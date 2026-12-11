import argparse
import csv
import os
from dataclasses import dataclass, field
from pathlib import Path
from secrets import token_hex, token_urlsafe

from pydantic import TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import ArgumentError, IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.config import get_database_url
from app.database import Database
from app.domain import Role
from app.errors import DomainError
from app.models import User
from app.schemas import AccountEmail
from app.seed import CLINIC_SEED_LOCK, load_nma_staff, seed_nma_staff
from app.services.accounts import create_user, find_user_by_email, set_user_credentials
from app.staff_credentials import normalize_staff_name


@dataclass(frozen=True)
class LocalCredential:
    name: str
    role: Role
    email: str
    password: str = field(repr=False)


def provision_nma_accounts(
    session: Session, *, admin_email: str | None = None,
) -> list[LocalCredential]:
    """Provision missing roster accounts inside the caller's database transaction."""
    session.execute(CLINIC_SEED_LOCK)
    staff = load_nma_staff()
    seed_nma_staff(session, staff)

    names = {normalize_staff_name(name) for name, _ in staff}
    doctors = [
        user for user in session.scalars(select(User).join(User.doctor).order_by(User.id))
        if normalize_staff_name(user.name) in names
    ]
    if len(doctors) != len(names) or any(doctor.role != Role.DOCTOR for doctor in doctors):
        raise DomainError(409, "ambiguous_nma_staff", "Check the existing NMA doctor profiles.")

    credentials: list[LocalCredential] = []
    for profile in doctors:
        doctor = session.get(User, profile.id, with_for_update=True, populate_existing=True)
        if doctor.email is not None:
            continue
        email = f"doctor.nma.{doctor.id}@example.com"
        if find_user_by_email(session, email) is not None:
            email = f"doctor.nma.{doctor.id}.{token_hex(6)}@example.com"
        credential = LocalCredential(doctor.name, doctor.role, email, "Nma-" + token_urlsafe(24))
        set_user_credentials(session, doctor, credential.email, credential.password)
        credentials.append(credential)

    if admin_email:
        admin = find_user_by_email(session, admin_email)
        if admin is None:
            credential = LocalCredential(
                "NMA Local Administrator", Role.ADMIN, admin_email, "Nma-" + token_urlsafe(24),
            )
            create_user(session, credential.name, credential.email, credential.password, credential.role)
            credentials.append(credential)
        elif admin.role != Role.ADMIN:
            raise DomainError(409, "email_taken", "The selected admin email belongs to another role.")
    session.flush()
    return credentials


def _write_credentials(destination: Path, credentials: list[LocalCredential]) -> None:
    fd = os.open(destination, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8-sig", newline="") as stream:
            rows = csv.writer(stream)
            rows.writerow(("name", "role", "email", "password"))
            for item in credentials:
                rows.writerow((item.name, item.role, item.email, item.password))
            stream.flush()
            os.fsync(stream.fileno())
    except OSError:
        destination.unlink(missing_ok=True)
        raise


def main() -> None:
    parser = argparse.ArgumentParser(description="Enable individual accounts for the local NMA staff roster.")
    parser.add_argument(
        "--credentials-file", required=True, type=Path,
        help="New CSV path in a private directory outside any Git repository.",
    )
    parser.add_argument(
        "--admin-email",
        help="Optionally create a local administrator with this email. Existing credentials are kept.",
    )
    args = parser.parse_args()
    destination = args.credentials_file.expanduser().resolve()
    if any((parent / ".git").exists() for parent in destination.parents):
        parser.error("Choose a credentials file outside the Git repository.")
    try:
        admin_email = TypeAdapter(AccountEmail).validate_python(args.admin_email) if args.admin_email else None
    except ValidationError:
        parser.error("Enter a valid administrator email.")

    try:
        url = get_database_url()
        if url.host not in {"localhost", "127.0.0.1", "::1"} or {"host", "hostaddr", "service"} & url.query.keys():
            raise ValueError("Choose a local PostgreSQL database.")
        database = Database(url)
    except (ArgumentError, ValueError):
        raise SystemExit("Set the local PostgreSQL connection in .env or the environment.") from None
    try:
        with database.session_factory.begin() as session:
            credentials = provision_nma_accounts(session, admin_email=admin_email)
            if credentials:
                _write_credentials(destination, credentials)
        print(
            f"NMA directory ready. Credentials issued for {len(credentials)} "
            "newly enabled accounts."
        )
    except FileExistsError:
        raise SystemExit("Choose a new CSV path. The existing credentials file was kept.") from None
    except OSError:
        raise SystemExit("Could not write the credentials CSV.") from None
    except DomainError as error:
        raise SystemExit(error.message) from None
    except IntegrityError:
        raise SystemExit("New accounts conflict with existing clinic data.") from None
    except OperationalError:
        raise SystemExit("Could not provision the local PostgreSQL database.") from None
    finally:
        database.dispose()


if __name__ == "__main__":
    main()
