from datetime import date
from sqlalchemy import CheckConstraint, Date, ForeignKey, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(120), nullable=False)
    isi: Mapped[str] = mapped_column(Text, nullable=False)
    tanggal: Mapped[date] = mapped_column(
        Date, nullable=False, server_default=text("CURRENT_DATE")
    )
    prioritas: Mapped[int] = mapped_column(
        CheckConstraint("prioritas BETWEEN 1 AND 3", name="ck_item_prioritas"),
        nullable=False,
        default=1,
    )
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )

    kategori: Mapped["Kategori"] = relationship(back_populates="items")
