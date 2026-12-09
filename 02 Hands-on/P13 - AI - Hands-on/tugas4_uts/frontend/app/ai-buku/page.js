"use client";

import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const DAFTAR_KATEGORI = ["Fiksi", "Non-Fiksi", "Teknologi", "Sains", "Sejarah", "Lainnya"];

export default function SaranBukuPage() {
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [kategoriEdit, setKategoriEdit] = useState("Lainnya");
  const [ringkasanEdit, setRingkasanEdit] = useState("");
  const [keyakinan, setKeyakinan] = useState("");
  const [galat, setGalat] = useState("");
  const [sudahAdaHasil, setSudahAdaHasil] = useState(false);
  const kendali = useRef(null);

  async function mintaSaran(e) {
    e.preventDefault();
    setGalat("");
    kendali.current = new AbortController();
    setMemuat(true);

    try {
      const r = await fetch(`${API}/ai/saran-buku`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, deskripsi }),
        signal: kendali.current.signal,
      });

      if (!r.ok) {
        if (r.status === 502 || r.status === 503) {
          throw new Error("Layanan AI sedang tidak tersedia atau keluarannya tidak valid. Coba lagi nanti.");
        }
        if (r.status === 422) {
          throw new Error("Judul minimal 3 karakter dan deskripsi minimal 20 karakter.");
        }
        throw new Error(`Terjadi kesalahan (status ${r.status}).`);
      }

      const data = await r.json();
      setKategoriEdit(data.kategori);
      setRingkasanEdit(data.ringkasan);
      setKeyakinan(data.keyakinan);
      setSudahAdaHasil(true);
    } catch (err) {
      if (err.name !== "AbortError") {
        setGalat(err.message || "Gagal menghubungi server FastAPI. Pastikan server berjalan.");
      }
    } finally {
      setMemuat(false);
    }
  }

  function batalkan() {
    kendali.current?.abort();
  }

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Rak Buku Pribadi — Saran Kategori & Ringkasan AI</h1>

      <form onSubmit={mintaSaran}>
        <label htmlFor="judul-buku" style={{ display: "block", marginBottom: 6 }}>
          Judul Buku
        </label>
        <input
          id="judul-buku"
          type="text"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Contoh: Clean Code"
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
        />

        <label htmlFor="deskripsi-buku" style={{ display: "block", marginBottom: 6 }}>
          Deskripsi / Sinopsis Buku
        </label>
        <textarea
          id="deskripsi-buku"
          rows={5}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="Masukkan sinopsis atau catatan buku (minimal 20 karakter)..."
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
        />

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={memuat || judul.trim().length < 3 || deskripsi.trim().length < 20}>
            {memuat ? "Memproses..." : "Minta Saran AI"}
          </button>
          {memuat && (
            <button type="button" onClick={batalkan}>
              Batal
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status" style={{ marginTop: 12, color: "#555" }}>
          Menganalisis buku, biasanya 5 sampai 15 detik...
        </p>
      )}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "#b91c1c", background: "#fee2e2", padding: 10, borderRadius: 6 }}>
          {galat}
        </p>
      )}

      {sudahAdaHasil && (
        <section style={{ marginTop: 20, padding: 14, border: "1px solid #d1d5db", borderRadius: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600, background: "#fef3c7", color: "#92400e", padding: "3px 8px", borderRadius: 4 }}>
              Dibuat AI, periksa sebelum dipakai
            </span>
            <span style={{ fontSize: 12, color: "#374151" }}>
              Keyakinan model: <strong>{keyakinan}</strong>
            </span>
          </div>

          {keyakinan === "rendah" && (
            <p style={{ fontSize: 13, color: "#92400e", background: "#fffbeb", padding: 8, borderRadius: 4, marginBottom: 10 }}>
              Keyakinan model rendah — silakan periksa dan pilih kategori atau edit ringkasan secara manual.
            </p>
          )}

          <label htmlFor="kategori-edit" style={{ display: "block", marginBottom: 6, fontSize: 14 }}>
            Saran Kategori (dapat diubah)
          </label>
          <select
            id="kategori-edit"
            value={kategoriEdit}
            onChange={(e) => setKategoriEdit(e.target.value)}
            style={{ width: "100%", padding: 8, marginBottom: 12 }}
          >
            {DAFTAR_KATEGORI.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <label htmlFor="ringkasan-edit" style={{ display: "block", marginBottom: 6, fontSize: 14 }}>
            Ringkasan Deskripsi (dapat diedit)
          </label>
          <textarea
            id="ringkasan-edit"
            rows={4}
            value={ringkasanEdit}
            onChange={(e) => setRingkasanEdit(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </section>
      )}
    </main>
  );
}
