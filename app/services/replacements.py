from datetime import date, datetime, time

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import CLINIC_TZ, now
from app.domain import AppointmentStatus, Role
from app.errors import DomainError
from app.models import Appointment, DayOff, User
from app.services import visits, waitlist
from app.services.notifications import notify
from app.services.schedule import available_slots, get_doctor
from app.workflow_models import ReplacementOffer


def propose_replacements(
    session: Session, doctor_id: int, replacement_doctor_id: int, day: date
) -> list[ReplacementOffer]:
    if doctor_id == replacement_doctor_id:
        raise DomainError(409, "same_doctor", "Choose a different doctor for the replacement.")
    current_time = now(session)
    if day < current_time.date():
        raise DomainError(409, "past_date", "Choose today or a future date.")

    # Keep both schedules steady until this request ends.
    # Take the locks in ID order so simultaneous requests wait in the same order.
    doctors_by_id = {}
    for locked_doctor_id in sorted((doctor_id, replacement_doctor_id)):
        doctors_by_id[locked_doctor_id] = get_doctor(session, locked_doctor_id, lock=True)
    original_doctor = doctors_by_id[doctor_id]
    replacement_doctor = doctors_by_id[replacement_doctor_id]
    if original_doctor.specialty_id != replacement_doctor.specialty_id:
        raise DomainError(
            409, "specialty_mismatch", "The replacement doctor must have the same specialty."
        )
    if not replacement_doctor.is_active:
        raise DomainError(409, "replacement_inactive", "The replacement doctor is not active.")

    appointments = _find_shift_appointments(session, doctor_id, day, current_time)
    if not appointments:
        raise DomainError(
            409, "no_visits_to_replace", "There are no upcoming visits to replace on this date."
        )

    # Match both times. A 09:00–09:30 appointment needs the full half hour.
    replacement_slots = set(available_slots(session, replacement_doctor_id, day))
    for appointment in appointments:
        appointment_time = (appointment.starts_at, appointment.ends_at)
        if appointment_time not in replacement_slots:
            raise DomainError(
                409,
                "replacement_unavailable",
                "The replacement doctor does not have matching free slots for every visit.",
            )

    # Close the shift only after checking that every appointment can be covered.
    day_off = session.get(DayOff, (doctor_id, day), populate_existing=True)
    if day_off is None:
        day_off = DayOff(doctor_id=doctor_id, date=day)
        session.add(day_off)
    day_off.closed_for_replacement = True
    waitlist.expire_day_offers(session, doctor_id, day)

    # An offer asks the patient to confirm. The appointment moves on acceptance.
    return _send_replacement_offers(session, appointments, replacement_doctor_id, day, current_time)


def _find_shift_appointments(
    session: Session, doctor_id: int, day: date, current_time: datetime
) -> list[Appointment]:
    start_of_day = datetime.combine(day, time.min, CLINIC_TZ)
    end_of_day = datetime.combine(day, time.max, CLINIC_TZ)
    query = select(Appointment).where(
        Appointment.doctor_id == doctor_id,
        Appointment.status == AppointmentStatus.BOOKED,
        Appointment.starts_at.between(start_of_day, end_of_day),
        Appointment.starts_at > current_time,
    )
    return list(session.scalars(query.order_by(Appointment.starts_at, Appointment.id)))


def _send_replacement_offers(
    session: Session,
    appointments: list[Appointment],
    replacement_doctor_id: int,
    day: date,
    current_time: datetime,
) -> list[ReplacementOffer]:
    appointment_ids = [appointment.id for appointment in appointments]
    query = select(ReplacementOffer).where(
        ReplacementOffer.appointment_id.in_(appointment_ids),
        ReplacementOffer.status == "pending",
    )
    pending_by_appointment = {}
    for pending_offer in session.scalars(query):
        pending_by_appointment[pending_offer.appointment_id] = pending_offer

    offers = []
    message = f"A replacement doctor is available for your visit on {day} at the same time."
    for appointment in appointments:
        previous_offer = pending_by_appointment.get(appointment.id)
        if previous_offer is not None:
            if previous_offer.replacement_doctor_id == replacement_doctor_id:
                # A repeated request returns the same offer.
                offers.append(previous_offer)
                continue
            previous_offer.status = "stale"
            # Save the change before adding a new offer. Each visit can have one pending offer.
            session.flush()

        offer = ReplacementOffer(
            appointment_id=appointment.id,
            original_doctor_id=appointment.doctor_id,
            replacement_doctor_id=replacement_doctor_id,
            starts_at=appointment.starts_at,
            ends_at=appointment.ends_at,
            status="pending",
            created_at=current_time,
        )
        session.add(offer)
        session.flush()
        notify(session, appointment.patient_id, "doctor_replacement", message, offer.id)
        offers.append(offer)
    return offers


def list_replacements(session: Session, user: User) -> list[ReplacementOffer]:
    query = select(ReplacementOffer)
    if user.role == Role.PATIENT:
        query = query.join(Appointment, Appointment.id == ReplacementOffer.appointment_id)
        query = query.where(Appointment.patient_id == user.id)
    return list(
        session.scalars(query.order_by(ReplacementOffer.created_at.desc(), ReplacementOffer.id.desc()))
    )


def accept_replacement(session: Session, patient_id: int, offer_id: int) -> Appointment:
    offer = session.get(ReplacementOffer, offer_id)
    if offer is None:
        raise DomainError(404, "replacement_not_found", "Replacement offer not found.")
    visits.lock_patient(session, patient_id)
    appointment = visits.lock_appointment(
        session, offer.appointment_id, additional_doctor_id=offer.replacement_doctor_id
    )
    if appointment.patient_id != patient_id:
        raise DomainError(403, "replacement_forbidden", "You can only confirm your own replacement.")

    # Read the offer again once the locks are held. Another request may have changed it.
    session.refresh(offer, with_for_update=True)
    offer_is_pending = offer.status == "pending"
    visit_is_booked = appointment.status == AppointmentStatus.BOOKED
    visit_is_in_the_future = appointment.starts_at > now(session)
    same_doctor = appointment.doctor_id == offer.original_doctor_id
    same_time = (appointment.starts_at, appointment.ends_at) == (offer.starts_at, offer.ends_at)
    if not (
        offer_is_pending and visit_is_booked and visit_is_in_the_future
        and same_doctor and same_time
    ):
        raise DomainError(409, "offer_unavailable", "This replacement offer is no longer available.")

    # The substitute may have received another booking since the offer was sent.
    replacement_doctor = get_doctor(session, offer.replacement_doctor_id)
    start, end = visits.get_booking_slot(session, replacement_doctor, offer.starts_at)
    if end != offer.ends_at:
        raise DomainError(
            409, "replacement_unavailable", "The replacement doctor's schedule has changed."
        )
    visits.ensure_slot_free(
        session, patient_id, replacement_doctor.id, start, end,
        exclude_appointment_id=appointment.id,
    )

    # Move the existing visit to the new doctor and keep its time.
    appointment.doctor_id = replacement_doctor.id
    offer.status = "accepted"
    session.flush()
    waitlist.expire_slot_offers(session, replacement_doctor.id, start)
    return appointment
