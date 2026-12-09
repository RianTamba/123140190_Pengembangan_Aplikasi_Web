from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


@app.get("/")
def beranda():
    return {"pesan": "API KRS PostgreSQL berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: DB, sks: int | None = None, batas: int = 10):
    q = select(Matkul)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    q = q.order_by(Matkul.id).limit(batas)
    return db.scalars(q).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: DB):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    return matkul


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(m: MatkulIn, db: DB):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == m.kode))
    if sudah_ada:
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    baru = Matkul(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, m: MatkulIn, db: DB):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    if m.kode != kode:
        duplikat = db.scalar(select(Matkul).where(Matkul.kode == m.kode))
        if duplikat:
            raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    matkul.kode = m.kode
    matkul.nama = m.nama
    matkul.sks = m.sks
    matkul.deskripsi = m.deskripsi
    db.commit()
    db.refresh(matkul)
    return matkul


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: DB):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    db.delete(matkul)
    db.commit()
