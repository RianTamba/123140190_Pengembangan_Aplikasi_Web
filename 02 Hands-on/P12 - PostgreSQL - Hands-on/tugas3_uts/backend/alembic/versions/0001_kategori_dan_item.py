"""tabel kategori dan item pengumuman himpunan

Revision ID: 0001_uts
Revises:
Create Date: 2026-12-09
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_uts"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "kategori",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("nama", sa.String(length=60), nullable=False, unique=True),
    )
    op.create_table(
        "item",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("judul", sa.String(length=120), nullable=False),
        sa.Column("isi", sa.Text(), nullable=False),
        sa.Column(
            "tanggal",
            sa.Date(),
            nullable=False,
            server_default=sa.text("CURRENT_DATE"),
        ),
        sa.Column("prioritas", sa.Integer(), nullable=False),
        sa.Column(
            "kategori_id",
            sa.Integer(),
            sa.ForeignKey("kategori.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.CheckConstraint("prioritas BETWEEN 1 AND 3", name="ck_item_prioritas"),
    )


def downgrade() -> None:
    op.drop_table("item")
    op.drop_table("kategori")
