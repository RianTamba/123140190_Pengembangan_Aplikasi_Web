from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    q = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for m in db.scalars(q).all():
        print(f"{m.kode} | {m.nama} | {m.sks} SKS")

    kode_baru = "IF25-21030"
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
    if not sudah_ada:
        baru = Matkul(kode=kode_baru, nama="Kecerdasan Buatan", sks=3)
        db.add(baru)
        db.commit()
        db.refresh(baru)
        print(f"Ditambahkan: id={baru.id}, kode={baru.kode}, nama={baru.nama}")
