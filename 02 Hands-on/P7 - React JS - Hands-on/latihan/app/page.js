"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://localhost:8000";
const BATAS_SKS = 29; // 20 + B (NIM 123140190 -> B = 9)

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState("");
  const [diambil, setDiambil] = useState([]);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [galatKolom, setGalatKolom] = useState({});
  const [galatUmum, setGalatUmum] = useState("");
  const [pesanBerhasil, setPesanBerhasil] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/matkul`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil daftar mata kuliah");
        return res.json();
      })
      .then((data) => {
        setMatkul(data);
        setGalatMuat("");
      })
      .catch(() => {
        setGalatMuat("Gagal memuat data dari server API.");
      })
      .finally(() => {
        setMemuat(false);
      });
  }, []);

  const totalSks = matkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((acc, m) => acc + m.sks, 0);

  function toggleAmbil(item) {
    if (diambil.includes(item.kode)) {
      setDiambil(diambil.filter((k) => k !== item.kode));
      return;
    }
    if (totalSks + item.sks > BATAS_SKS) {
      setGalatUmum(`Total SKS melebihi batas maksimal ${BATAS_SKS} SKS.`);
      return;
    }
    setGalatUmum("");
    setDiambil([...diambil, item.kode]);
  }

  async function tambahMatkul(e) {
    e.preventDefault();
    setGalatKolom({});
    setGalatUmum("");
    setPesanBerhasil("");

    const payload = {
      kode: kode.trim(),
      nama: nama.trim(),
      sks: sks === "" ? "" : Number(sks),
    };

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 422) {
        const { detail } = await res.json();
        const perKolom = {};
        if (Array.isArray(detail)) {
          for (const err of detail) {
            const field = err.loc?.[err.loc.length - 1];
            if (field && !perKolom[field]) {
              perKolom[field] = err.msg;
            }
          }
          if (detail[0]?.msg && Object.keys(perKolom).length === 0) {
            setGalatUmum(detail[0].msg);
          }
        }
        setGalatKolom(perKolom);
        return;
      }

      if (res.status === 409) {
        const data = await res.json();
        setGalatUmum(data.detail || "Kode mata kuliah sudah ada.");
        return;
      }

      if (!res.ok) {
        setGalatUmum("Gagal menyimpan. Coba lagi.");
        return;
      }

      const baru = await res.json();
      setMatkul((prev) => [...prev, baru]);
      setKode("");
      setNama("");
      setSks("");
      setPesanBerhasil("Mata kuliah tersimpan.");
    } catch {
      setGalatUmum("Tidak dapat terhubung ke server FastAPI.");
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1>KRS — Daftar Mata Kuliah</h1>
      <p>
        Total SKS diambil: <strong>{totalSks}</strong> / {BATAS_SKS} SKS
      </p>

      <section style={{ marginBottom: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <h2 style={{ marginTop: 0 }}>Tambah Mata Kuliah</h2>
        <form onSubmit={tambahMatkul} noValidate>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="kode" style={{ display: "block", fontWeight: 600 }}>
              Kode (pola IF00-00000)
            </label>
            <input
              id="kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="IF25-22099"
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
            {galatKolom.kode && (
              <div role="alert" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                {galatKolom.kode}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="nama" style={{ display: "block", fontWeight: 600 }}>
              Nama Mata Kuliah
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Pemrograman Web Lanjut"
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
            {galatKolom.nama && (
              <div role="alert" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                {galatKolom.nama}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="sks" style={{ display: "block", fontWeight: 600 }}>
              SKS (1–6)
            </label>
            <input
              id="sks"
              type="number"
              value={sks}
              onChange={(e) => setSks(e.target.value)}
              placeholder="3"
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
            {galatKolom.sks && (
              <div role="alert" style={{ fontSize: "0.85rem", marginTop: 4 }}>
                {galatKolom.sks}
              </div>
            )}
          </div>

          <button type="submit">Simpan</button>

          {galatUmum && (
            <p role="alert" style={{ marginTop: 10 }}>
              {galatUmum}
            </p>
          )}
          {pesanBerhasil && (
            <p style={{ color: "#136f3a", marginTop: 10 }}>{pesanBerhasil}</p>
          )}
        </form>
      </section>

      {memuat && <p>Memuat data mata kuliah...</p>}
      {galatMuat && <p role="alert">{galatMuat}</p>}
      {!memuat &&
        !galatMuat &&
        matkul.map((m) => (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
            diambil={diambil.includes(m.kode)}
            onToggle={() => toggleAmbil(m)}
          />
        ))}
    </main>
  );
}
