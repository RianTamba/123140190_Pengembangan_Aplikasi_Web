const API_URL = "http://localhost:8000";

const elDaftar = document.getElementById("daftar-item");
const elKategoriSelect = document.getElementById("kategori-id");
const elStatus = document.getElementById("status");
let petaKategori = {};

function tampilkanStatus(pesan, galat = false) {
  elStatus.textContent = pesan;
  elStatus.style.color = galat ? "#991b1b" : "#166534";
}

async function muatKategori() {
  const res = await fetch(`${API_URL}/kategori`);
  if (!res.ok) throw new Error("Gagal memuat kategori");
  const data = await res.json();
  petaKategori = {};
  elKategoriSelect.innerHTML = "";
  for (const k of data) {
    petaKategori[k.id] = k.nama;
    const opt = document.createElement("option");
    opt.value = k.id;
    opt.textContent = k.nama;
    elKategoriSelect.appendChild(opt);
  }
}

async function muatItem() {
  const res = await fetch(`${API_URL}/item`);
  if (!res.ok) throw new Error("Gagal memuat pengumuman");
  const data = await res.json();
  elDaftar.innerHTML = "";
  if (data.length === 0) {
    elDaftar.textContent = "Belum ada pengumuman di basis data.";
    return;
  }
  for (const item of data) {
    const artikel = document.createElement("article");
    artikel.className = "pengumuman";

    const judul = document.createElement("h3");
    judul.textContent = item.judul;

    const meta = document.createElement("p");
    const namaKat = petaKategori[item.kategori_id] || `Kategori #${item.kategori_id}`;
    meta.textContent = `${namaKat} · Prioritas ${item.prioritas} · ${item.tanggal}`;

    const isi = document.createElement("p");
    isi.textContent = item.isi;

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "hapus";
    btnHapus.textContent = "Hapus";
    btnHapus.addEventListener("click", async () => {
      const del = await fetch(`${API_URL}/item/${item.id}`, { method: "DELETE" });
      if (!del.ok) {
        tampilkanStatus("Gagal menghapus pengumuman.", true);
        return;
      }
      tampilkanStatus("Pengumuman dihapus dari PostgreSQL.");
      await muatItem();
    });

    artikel.append(judul, meta, isi, btnHapus);
    elDaftar.appendChild(artikel);
  }
}

document.getElementById("form-kategori").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = document.getElementById("nama-kategori").value.trim();
  const res = await fetch(`${API_URL}/kategori`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    tampilkanStatus(err.detail || "Gagal menambah kategori.", true);
    return;
  }
  document.getElementById("nama-kategori").value = "";
  tampilkanStatus("Kategori tersimpan.");
  await muatKategori();
});

document.getElementById("form-item").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    judul: document.getElementById("judul").value.trim(),
    isi: document.getElementById("isi").value.trim(),
    kategori_id: Number(elKategoriSelect.value),
    prioritas: Number(document.getElementById("prioritas").value),
  };
  const res = await fetch(`${API_URL}/item`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = Array.isArray(err.detail) ? err.detail[0]?.msg : err.detail;
    tampilkanStatus(msg || "Gagal menyimpan pengumuman.", true);
    return;
  }
  document.getElementById("judul").value = "";
  document.getElementById("isi").value = "";
  tampilkanStatus("Pengumuman tersimpan ke PostgreSQL.");
  await muatItem();
});

async function mulai() {
  try {
    await muatKategori();
    await muatItem();
  } catch {
    tampilkanStatus("Tidak dapat terhubung ke API FastAPI di port 8000.", true);
  }
}

mulai();
