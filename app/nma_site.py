from pathlib import Path
from urllib.parse import quote

from fastapi import FastAPI, Request
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles


SITE_DIR = Path(__file__).resolve().parent.parent / "nma_site"


class NmaPages(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if response.headers.get("content-type", "").startswith("text/html"):
            response.headers["Cache-Control"] = "no-cache"
        return response


def mount_nma(application: FastAPI) -> None:
    if not (SITE_DIR / "index.html").is_file():
        return
    @application.get("/nma", include_in_schema=False)
    @application.get("/nma/{path:path}", include_in_schema=False)
    def previous_address(request: Request, path: str = "") -> RedirectResponse:
        target = quote("/" + path.replace("\\", "/").lstrip("/"), safe="/@")
        if request.url.query:
            target += "?" + request.url.query
        return RedirectResponse(target, status_code=308)

    # API routes and Swagger take precedence over the downloaded pages.
    application.mount("/", NmaPages(directory=SITE_DIR, html=True), name="nma")
