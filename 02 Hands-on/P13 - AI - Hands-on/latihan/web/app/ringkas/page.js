"use client";

import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [hasilEdit, setHasilEdit] = useState("");
  const [kategori, setKategori] = useState("");
  const [galat, setGalat] = useState("");
  const [sudahAdaHasil, setSudahAdaHasil] = useState(false);
  const kendali = useRef(null);

  async function ringkasTeks(e) {
    e.preventDefault();
    setGalat("");
    kendali.current = new AbortController();
    setMemuat(true);

    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });

      if (!r.ok) {
        if (r.status === 502 || r.status === 503) {
          throw new Error("Layanan AI sedang bermasalah atau format jawaban tidak valid. Silakan coba lagi.");
        }
        if (r.status === 422) {
          throw new Error("Teks harus memiliki panjang antara 50 sampai 4500 karakter.");
        }
        throw new Error(`Permintaan gagal dengan status ${r.status}.`);
      }

      const data = await r.json();
      setKategori(data.kategori);
      setHasilEdit(data.poin.map((p) => `- ${p}`).join("\n"));
      setSudahAdaHasil(true);
    } catch (err) {
      if (err.name !== "AbortError") {
        setGalat(err.message || "Gagal meringkas. Server tidak dapat dihubungi, silakan coba lagi.");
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
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={ringkasTeks}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", marginBottom: 8 }}>
          Teks Pengumuman (50–4500 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel teks pengumuman kampus di sini..."
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
        />

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" disabled={memuat || teks.trim().length < 50}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>

          {memuat && (
            <button type="button" onClick={batalkan}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status" style={{ marginTop: 12, color: "#555" }}>
          Meringkas, biasanya 5 sampai 15 detik...
        </p>
      )}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "#b91c1c", background: "#fee2e2", padding: 10, borderRadius: 6 }}>
          {galat}
        </p>
      )}

      {sudahAdaHasil && (
        <section style={{ marginTop: 20, padding: 14, border: "1px solid #d1d5db", borderRadius: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, background: "#fef3c7", color: "#92400e", padding: "3px 8px", borderRadius: 4 }}>
              Dibuat AI, periksa sebelum dipakai
            </span>
            <span style={{ fontSize: 12, background: "#e0e7ff", color: "#3730a3", padding: "3px 8px", borderRadius: 4 }}>
              Kategori: {kategori}
            </span>
          </div>

          <label htmlFor="hasil-ringkasan" style={{ display: "block", marginBottom: 6, fontSize: 14 }}>
            Hasil Ringkasan (dapat diedit sebelum disimpan)
          </label>
          <textarea
            id="hasil-ringkasan"
            rows={5}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </section>
      )}
    </main>
  );
}
