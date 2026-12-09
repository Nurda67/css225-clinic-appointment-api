from hashlib import sha256
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError, OperationalError
from starlette.exceptions import HTTPException

from app.config import get_database_url, get_jwt_secret
from app.database import Database
from app.errors import (
    DomainError,
    ErrorResponse,
    handle_database_error,
    handle_domain_error,
    handle_http_error,
    handle_integrity_error,
    handle_validation_error,
)
from app.nma_site import mount_nma
from app.routers import auth, booking_workflows, directory, encounters, outcomes, schedule, visits


def create_app(database: Database | None = None) -> FastAPI:
    application = FastAPI(
        title="Clinic Appointment API",
        version="4.0.0",
        description=(
            "Find doctors, book appointments, and manage clinic schedules. "
            "Open /clinic for the clinic desk or /docs for the API."
        ),
        responses={422: {"model": ErrorResponse, "description": "Invalid request"}},
    )
    if database is None:
        database = Database(get_database_url())
    application.state.database = database
    application.state.jwt_secret = get_jwt_secret()

    application.add_exception_handler(DomainError, handle_domain_error)
    application.add_exception_handler(RequestValidationError, handle_validation_error)
    application.add_exception_handler(HTTPException, handle_http_error)
    application.add_exception_handler(IntegrityError, handle_integrity_error)
    application.add_exception_handler(OperationalError, handle_database_error)

    @application.get("/", tags=["Service"])
    def root() -> dict[str, str]:
        return {"service": "Clinic Appointment API", "docs": "/docs"}

    web_dir = Path(__file__).resolve().parent / "web"
    assets_hash = sha256()
    for path in sorted(web_dir.rglob("*")):
        if path.is_file():
            assets_hash.update(path.relative_to(web_dir).as_posix().encode("utf-8"))
            assets_hash.update(path.read_bytes())
    asset_prefix = f"/clinic-assets/{assets_hash.hexdigest()[:12]}"
    clinic_html = (web_dir / "index.html").read_text(encoding="utf-8")
    clinic_html = clinic_html.replace("/clinic-assets/", f"{asset_prefix}/")

    # Keep the HTML and its assets on the same release after a deploy.
    assets = StaticFiles(directory=web_dir)
    application.mount(asset_prefix, assets, name="versioned-clinic-assets")
    application.mount("/clinic-assets", assets, name="clinic-assets")

    @application.get("/clinic", include_in_schema=False)
    def clinic() -> HTMLResponse:
        return HTMLResponse(clinic_html, headers={"Cache-Control": "no-store"})

    application.include_router(auth.router)
    application.include_router(schedule.router)
    application.include_router(visits.router)
    application.include_router(directory.router)
    application.include_router(booking_workflows.router)
    application.include_router(encounters.router)
    application.include_router(outcomes.router)
    mount_nma(application)
    return application


app = create_app()
