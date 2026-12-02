from datetime import date, datetime

from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session

from app.database import CLINIC_TZ, now
from app.domain import AppointmentStatus
from app.errors import DomainError
from app.models import Appointment, DayOff, Schedule
from app.services.notifications import notify
from app.services.schedule import available_slots, day_slots, get_doctor, schedule_slots
from app.workflow_models import WaitlistEntry


def join_waitlist(
    session: Session, patient_id: int, doctor_id: int, day: date,
    requested_start: datetime | None = None,
) -> WaitlistEntry:
    current_time = now(session)
    if day < current_time.date():
        raise DomainError(409, "past_date", "Choose today or a future date.")

    doctor = get_doctor(session, doctor_id, lock=True)
    if not doctor.is_active:
        raise DomainError(409, "doctor_inactive", "This doctor is not accepting appointments.")
    schedule = session.get(Schedule, (doctor_id, day.weekday()), populate_existing=True)
    day_off = session.get(DayOff, (doctor_id, day), populate_existing=True)
    if schedule is None or day_off is not None:
        raise DomainError(409, "doctor_unavailable", "The doctor does not work on this date.")
    has_future_time = any(slot_start > current_time for slot_start, _ in schedule_slots(schedule, day))
    if not has_future_time:
        raise DomainError(409, "no_future_slots", "There are no future times on this date.")

    if requested_start is not None:
        slot = next(
            (slot for slot in day_slots(session, doctor_id, day) if slot[0] == requested_start), None
        )
        if slot is None:
            raise DomainError(409, "invalid_slot", "Choose a future time from this doctor's schedule.")
        requested_start, end, booked = slot
        if not booked:
            raise DomainError(409, "slot_available", "This time is free now. Reopen availability to book it.")
        patient_conflict = session.scalar(select(Appointment.id).where(
            Appointment.patient_id == patient_id,
            Appointment.status != AppointmentStatus.CANCELLED,
            Appointment.starts_at < end,
            Appointment.ends_at > requested_start,
        ).limit(1))
        if patient_conflict is not None:
            raise DomainError(409, "patient_conflict", "You already have a visit during this time.")

    # A patient can wait for this doctor and date only once at a time.
    active_entry_query = select(WaitlistEntry).where(
        WaitlistEntry.patient_id == patient_id,
        WaitlistEntry.doctor_id == doctor_id,
        WaitlistEntry.day == day,
        WaitlistEntry.status.in_(("waiting", "offered")),
    )
    active_entry = session.scalar(active_entry_query)
    if active_entry is not None:
        offer_expired = (
            active_entry.status == "offered"
            and active_entry.offered_start is not None
            and active_entry.offered_start <= current_time
        )
        preference_changed = (
            active_entry.status == "waiting" and active_entry.requested_start != requested_start
        )
        if not offer_expired and not preference_changed:
            raise DomainError(409, "already_waiting", "You already joined this waitlist.")
        active_entry.status = "expired"
        session.flush()  # Leave room for the new entry under the one-entry-per-day constraint.

    entry = WaitlistEntry(
        patient_id=patient_id,
        doctor_id=doctor_id,
        day=day,
        requested_start=requested_start,
        status="waiting",
        created_at=current_time,
    )
    session.add(entry)
    session.flush()
    return entry


def list_waitlist(session: Session, patient_id: int) -> list[WaitlistEntry]:
    query = (
        select(WaitlistEntry)
        .where(WaitlistEntry.patient_id == patient_id)
        .order_by(WaitlistEntry.created_at.desc(), WaitlistEntry.id.desc())
    )
    return list(session.scalars(query))


def get_patient_entry(session: Session, patient_id: int, entry_id: int) -> WaitlistEntry:
    entry = session.get(WaitlistEntry, entry_id)
    if entry is None:
        raise DomainError(404, "waitlist_entry_not_found", "Waitlist entry not found.")
    if entry.patient_id != patient_id:
        raise DomainError(403, "waitlist_forbidden", "You can only accept your own offers.")
    return entry


def offer_released_slot(
    session: Session, doctor_id: int, previous_patient_id: int, starts_at: datetime, ends_at: datetime
) -> None:
    # At this point the cancellation or move is saved, and the doctor's schedule is locked.
    start = starts_at.astimezone(CLINIC_TZ)
    day = start.date()
    if start <= now(session) or not get_doctor(session, doctor_id).is_active:
        return

    released_time = (start, ends_at)
    if released_time not in available_slots(session, doctor_id, day):
        return

    # An appointment overlaps when it starts before this slot ends and ends after it starts.
    # A visit starting at 09:30 can follow one that ends at 09:30.
    patients_already_booked = select(Appointment.patient_id).where(
        Appointment.status != AppointmentStatus.CANCELLED,
        Appointment.starts_at < ends_at,
        Appointment.ends_at > start,
    )
    waiting_for_this_day = select(WaitlistEntry).where(
        WaitlistEntry.doctor_id == doctor_id,
        WaitlistEntry.day == day,
        WaitlistEntry.status == "waiting",
        or_(WaitlistEntry.requested_start.is_(None), WaitlistEntry.requested_start == start),
    )
    # Skip the patient who released the time and anyone already booked during it.
    eligible_patients = waiting_for_this_day.where(
        WaitlistEntry.patient_id != previous_patient_id,
        WaitlistEntry.patient_id.not_in(patients_already_booked),
    )
    # Sort by when each patient joined. Use the ID to break a tie.
    first_in_line = eligible_patients.order_by(WaitlistEntry.created_at, WaitlistEntry.id)
    next_entry = session.scalar(first_in_line.limit(1).with_for_update())
    if next_entry is None:
        return

    # Save the offer so the patient can accept it from their notification.
    next_entry.offered_start = start
    next_entry.status = "offered"
    message = f"A time opened on {day} at {start:%H:%M} clinic time."
    notify(session, next_entry.patient_id, "waitlist_offer", message, next_entry.id)


def expire_slot_offers(session: Session, doctor_id: int, starts_at: datetime) -> None:
    session.execute(
        update(WaitlistEntry)
        .where(
            WaitlistEntry.doctor_id == doctor_id,
            WaitlistEntry.offered_start == starts_at,
            WaitlistEntry.status == "offered",
        )
        .values(status="expired")
    )


def expire_day_offers(session: Session, doctor_id: int, day: date) -> None:
    session.execute(
        update(WaitlistEntry)
        .where(
            WaitlistEntry.doctor_id == doctor_id,
            WaitlistEntry.day == day,
            WaitlistEntry.status == "offered",
        )
        .values(status="expired")
    )
