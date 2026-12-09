from datetime import date
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Item, Kategori

app = FastAPI(title="API Pengumuman Himpunan (UTS + PostgreSQL)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class KategoriIn(BaseModel):
    nama: str = Field(min_length=3, max_length=60)


class KategoriOut(KategoriIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ItemIn(BaseModel):
    judul: str = Field(min_length=3, max_length=120)
    isi: str = Field(min_length=5)
    tanggal: date | None = None
    prioritas: int = Field(default=1, ge=1, le=3)
    kategori_id: int = Field(ge=1)


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    judul: str
    isi: str
    tanggal: date
    prioritas: int
    kategori_id: int


@app.get("/")
def beranda():
    return {"pesan": "API Pengumuman Himpunan berjalan"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.post("/kategori", response_model=KategoriOut, status_code=201)
def tambah_kategori(k: KategoriIn, db: DB):
    if db.scalar(select(Kategori).where(Kategori.nama == k.nama)):
        raise HTTPException(status_code=409, detail="Kategori sudah ada")
    baru = Kategori(nama=k.nama)
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: DB, kategori_id: int | None = None):
    q = select(Item)
    if kategori_id is not None:
        q = q.where(Item.kategori_id == kategori_id)
    return db.scalars(q.order_by(Item.id.desc())).all()


@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: DB):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return item


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: DB):
    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
    payload = data.model_dump()
    if payload["tanggal"] is None:
        payload["tanggal"] = date.today()
    baru = Item(**payload)
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, data: ItemIn, db: DB):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
    item.judul = data.judul
    item.isi = data.isi
    if data.tanggal is not None:
        item.tanggal = data.tanggal
    item.prioritas = data.prioritas
    item.kategori_id = data.kategori_id
    db.commit()
    db.refresh(item)
    return item


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: DB):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    db.delete(item)
    db.commit()
