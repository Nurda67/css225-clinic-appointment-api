import re
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles


SITE_DIR = Path(__file__).resolve().parent.parent / "nma_site"
ACCOUNT_ROUTE = re.compile(
    r"(?:sign-in(?:-email)?(?:\.1)?(?:\.html)?|sign-up(?:\.1)?(?:\.html)?)"
    r"(?:/index\.html(?:@[^/]*)?)?$",
    re.IGNORECASE,
)
APPOINTMENT_ROUTE = re.compile(r"index\.html@p=(?:120|325|2917|3079)\.html$", re.IGNORECASE)
SITE_LANGUAGES = {"en", "ru", "kk-kz", "ko"}


class NmaPages(StaticFiles):
    async def get_response(self, path, scope):
        if scope["method"] in {"GET", "HEAD"}:
            normalized_path = Path(path).as_posix().lower().rstrip("/")
            first_segment, _, rest = normalized_path.partition("/")
            route = rest if first_segment in SITE_LANGUAGES else normalized_path
            if ACCOUNT_ROUTE.fullmatch(route):
                panel = "register" if route.startswith("sign-up") else "login"
                return RedirectResponse(f"/clinic#{panel}", status_code=303)
            if APPOINTMENT_ROUTE.fullmatch(route):
                return RedirectResponse("/clinic#doctors", status_code=303)
        return await super().get_response(path, scope)


def mount_nma(application: FastAPI) -> None:
    if not (SITE_DIR / "index.html").is_file():
        return
    application.mount("/nma", NmaPages(directory=SITE_DIR, html=True), name="nma")

    # The preserved HTML and packed-page loader also use these absolute asset paths.
    for name in ("nma-pages", "nma-styles"):
        directory = SITE_DIR / name
        if directory.is_dir():
            application.mount("/" + name, StaticFiles(directory=directory), name=name)
