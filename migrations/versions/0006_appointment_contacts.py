"""Store the contact details supplied when booking a clinic appointment.

Revision ID: 0006_appointment_contacts
Revises: 0005_home_visit_requests
"""
import sqlalchemy as sa
from alembic import op


revision = "0006_appointment_contacts"
down_revision = "0005_home_visit_requests"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("appointments", sa.Column("contact_name", sa.String(120), nullable=True))
    op.add_column("appointments", sa.Column("primary_contact", sa.String(320), nullable=True))
    op.add_column("appointments", sa.Column("fallback_contact", sa.String(320), nullable=True))
    op.create_check_constraint(
        "ck_appointments_contact_set",
        "appointments",
        "(contact_name IS NULL AND primary_contact IS NULL AND fallback_contact IS NULL) "
        "OR (contact_name IS NOT NULL AND primary_contact IS NOT NULL)",
    )


def downgrade() -> None:
    op.drop_constraint("ck_appointments_contact_set", "appointments", type_="check")
    op.drop_column("appointments", "fallback_contact")
    op.drop_column("appointments", "primary_contact")
    op.drop_column("appointments", "contact_name")
