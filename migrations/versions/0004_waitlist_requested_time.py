"""Store the specific time requested by a waitlisted patient.

Revision ID: 0004_waitlist_requested_time
Revises: 0003_clinic_workflows
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_waitlist_requested_time"
down_revision = "0003_clinic_workflows"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("waitlist_entries", sa.Column("requested_start", sa.DateTime(timezone=True)))


def downgrade() -> None:
    op.drop_column("waitlist_entries", "requested_start")
