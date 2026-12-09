import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, diambil = false, onToggle }) {
  return (
    <article className={`${gaya.kartu} ${diambil ? gaya.diambil : ""}`}>
      <div>
        <div className={gaya.kode}>{kode}</div>
        <h3 className={gaya.nama}>{nama}</h3>
        <div className={gaya.sks}>{sks} SKS</div>
      </div>
      {onToggle && (
        <button type="button" onClick={onToggle}>
          {diambil ? "Batal" : "Ambil"}
        </button>
      )}
    </article>
  );
}
