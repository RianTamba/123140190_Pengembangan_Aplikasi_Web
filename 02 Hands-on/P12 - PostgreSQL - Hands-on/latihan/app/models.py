from sqlalchemy import CheckConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Matkul(Base):
    __tablename__ = "matkul"

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    nama: Mapped[str] = mapped_column(Text, nullable=False)
    sks: Mapped[int] = mapped_column(
        CheckConstraint("sks BETWEEN 1 AND 6", name="ck_matkul_sks"),
        nullable=False,
    )
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)
