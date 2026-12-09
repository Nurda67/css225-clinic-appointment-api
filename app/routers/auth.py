from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status

from app.browser_session import SESSION_COOKIE, require_same_origin, secure_cookie
from app.dependencies import DatabaseSession, get_current_user
from app.domain import Role
from app.errors import error_responses
from app.models import User
from app.schemas import LoginInput, RegistrationInput, TokenResponse, UserResponse
from app.security import ACCESS_TOKEN_LIFETIME, create_access_token
from app.services import accounts

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    responses=error_responses(409),
)
def register(body: RegistrationInput, session: DatabaseSession) -> User:
    """Register a patient account with a unique email address."""
    return accounts.create_user(
        session, body.name, body.email, body.password.get_secret_value(), Role.PATIENT
    )


@router.post("/login", response_model=TokenResponse, responses=error_responses(401))
def login(
    body: LoginInput, session: DatabaseSession, request: Request, response: Response
) -> TokenResponse:
    """Verify an email and password and return an access token."""
    user = accounts.authenticate_user(session, body.email, body.password.get_secret_value())
    token = create_access_token(user.id, request.app.state.jwt_secret)
    response.headers["Cache-Control"] = "no-store"
    return TokenResponse(access_token=token, token_type="bearer")


@router.post("/session", response_model=UserResponse, responses=error_responses(401, 403))
def sign_in(
    body: LoginInput, session: DatabaseSession, request: Request, response: Response
) -> User:
    """Sign in from NMA using the same JWT in a browser-only cookie."""
    require_same_origin(request)
    user = accounts.authenticate_user(session, body.email, body.password.get_secret_value())
    response.set_cookie(
        SESSION_COOKIE,
        create_access_token(user.id, request.app.state.jwt_secret),
        max_age=int(ACCESS_TOKEN_LIFETIME.total_seconds()),
        path="/",
        secure=secure_cookie(request),
        httponly=True,
        samesite="strict",
    )
    response.headers["Cache-Control"] = "no-store"
    return user


@router.delete("/session", status_code=status.HTTP_204_NO_CONTENT, responses=error_responses(403))
def sign_out(request: Request) -> Response:
    """Clear the browser's NMA session."""
    require_same_origin(request)
    response = Response(status_code=status.HTTP_204_NO_CONTENT, headers={"Cache-Control": "no-store"})
    response.delete_cookie(
        SESSION_COOKIE, path="/", secure=secure_cookie(request), httponly=True, samesite="strict"
    )
    return response


@router.get("/me", response_model=UserResponse, responses=error_responses(401))
def me(user: Annotated[User, Depends(get_current_user)], response: Response) -> User:
    """Get the current user's profile and role."""
    response.headers["Cache-Control"] = "no-store"
    return user
