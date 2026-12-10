"""Save home visit requests separately from confirmed clinic appointments.

Revision ID: 0005_home_visit_requests
Revises: 0004_waitlist_requested_time
"""
import sqlalchemy as sa
from alembic import op


revision = "0005_home_visit_requests"
down_revision = "0004_waitlist_requested_time"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "home_visit_requests",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("doctor_id", sa.Integer(), sa.ForeignKey("doctors.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("address", sa.String(500), nullable=False),
        sa.Column("primary_contact", sa.String(120), nullable=False),
        sa.Column("fallback_contact", sa.String(120)),
        sa.Column("preferred_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="pending"),
    )


def downgrade() -> None:
    op.drop_table("home_visit_requests")
