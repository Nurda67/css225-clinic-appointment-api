from datetime import date, datetime, time
from typing import Annotated, Literal

from fastapi import APIRouter, Query, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select

from app.browser_session import require_same_origin
from app.database import CLINIC_TZ, now
from app.dependencies import AdminUser, DatabaseSession
from app.errors import DomainError, error_responses
from app.models import Doctor, HomeVisitRequest, User


router = APIRouter(tags=["Home visits"])


class HomeVisitInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=120, pattern=r"^[^\x00]+$")
    address: str = Field(min_length=3, max_length=500, pattern=r"^[^\x00]+$")
    doctor_id: int = Field(gt=0)
    preferred_date: date
    preferred_time: time
    primary_contact: str = Field(min_length=3, max_length=120, pattern=r"^[^\x00]+$")
    fallback_contact: str | None = Field(default=None, min_length=3, max_length=120, pattern=r"^[^\x00]+$")
    consent: Literal[True]


class HomeVisitReceipt(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: Literal["pending"]


class HomeVisitDetails(HomeVisitReceipt):
    name: str
    address: str
    doctor_id: int
    doctor_name: str
    preferred_at: datetime
    created_at: datetime
    primary_contact: str
    fallback_contact: str | None


@router.post(
    "/home-visit-requests",
    response_model=HomeVisitReceipt,
    status_code=201,
    responses=error_responses(403, 404, 422),
)
def request_home_visit(body: HomeVisitInput, request: Request, session: DatabaseSession) -> HomeVisitRequest:
    """Save a request for clinic confirmation without booking an appointment."""
    require_same_origin(request)
    received_at = now(session)
    if body.preferred_date <= received_at.date():
        raise DomainError(422, "home_visit_date", "Choose a clinic date from tomorrow onward.")
    if body.preferred_time.tzinfo is not None or not time(8) <= body.preferred_time <= time(12):
        raise DomainError(422, "home_visit_time", "Choose a clinic time from 08:00 to 12:00.")
    doctor = session.get(Doctor, body.doctor_id, with_for_update=True)
    if doctor is None or not doctor.is_active:
        raise DomainError(404, "home_visit_doctor", "This doctor is no longer available.")

    application = HomeVisitRequest(
        doctor_id=doctor.id,
        name=body.name,
        address=body.address,
        primary_contact=body.primary_contact,
        fallback_contact=body.fallback_contact,
        preferred_at=datetime.combine(body.preferred_date, body.preferred_time, CLINIC_TZ),
        created_at=received_at,
    )
    session.add(application)
    session.flush()
    return application


@router.get(
    "/admin/home-visit-requests",
    response_model=list[HomeVisitDetails],
    responses=error_responses(401, 403),
)
def list_home_visit_requests(
    session: DatabaseSession, _admin: AdminUser, limit: Annotated[int, Query(ge=1, le=100)] = 50
) -> list[HomeVisitDetails]:
    """Give administrators the contact details needed to confirm recent requests."""
    rows = session.execute(
        select(HomeVisitRequest, User.name)
        .join(Doctor, Doctor.id == HomeVisitRequest.doctor_id)
        .join(User, User.id == Doctor.id)
        .order_by(HomeVisitRequest.id.desc())
        .limit(limit)
    )
    return [
        HomeVisitDetails(
            id=application.id,
            status=application.status,
            name=application.name,
            address=application.address,
            doctor_id=application.doctor_id,
            doctor_name=doctor_name,
            preferred_at=application.preferred_at,
            created_at=application.created_at,
            primary_contact=application.primary_contact,
            fallback_contact=application.fallback_contact,
        )
        for application, doctor_name in rows
    ]
