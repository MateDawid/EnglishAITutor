"""db_message

Revision ID: 6e2d9341bc74
Revises: 40aa3b7a893e
Create Date: 2026-11-29 09:05:51

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "6e2d9341bc74"
down_revision: Union[str, Sequence[str], None] = "40aa3b7a893e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "messages",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("conversation_id", sa.UUID(), nullable=False),
        sa.Column("sequence_no", sa.Integer(), nullable=False),
        sa.Column(
            "role",
            sa.Enum("USER", "ASSISTANT", name="message_role_enum"),
            nullable=False,
        ),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(
            ["conversation_id"],
            ["conversations.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("conversation_id", "sequence_no", name="uq_messages_conversation_sequence_no"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("messages")
    sa.Enum("USER", "ASSISTANT", name="message_role_enum").drop(op.get_bind(), checkfirst=True)
