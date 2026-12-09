import os

from fastapi import Request

from app.errors import DomainError


SESSION_COOKIE = "nma_session"


def secure_cookie(request: Request) -> bool:
    return request.url.scheme == "https" or bool(os.getenv("RENDER_EXTERNAL_HOSTNAME"))


def require_same_origin(request: Request) -> None:
    scheme = "https" if secure_cookie(request) else "http"
    expected = f"{scheme}://{request.url.netloc}"
    if request.headers.get("origin") != expected:
        raise DomainError(403, "invalid_origin", "Submit this request from the NMA website.")
