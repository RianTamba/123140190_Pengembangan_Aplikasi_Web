-- Tugas Praktikum Minggu 12 - Bagian 1: Basis Data PostgreSQL
-- NIM: 123140190 (A = 5, B = 9)
-- Persiapan di psql / terminal:
--   createdb krs_123140190
--   psql -d krs_123140190 -f schema.sql
--   psql -d krs_123140190 -f seed.sql

-- 1. Cek tabel dan isi awal
SELECT * FROM mahasiswa;
SELECT * FROM matkul;
SELECT * FROM krs;

-- 2. Tambahkan diri sendiri ke tabel mahasiswa, lalu ambil 3 mata kuliah ke krs (semester 3)
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140190', 'Rian Tamba')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
JOIN matkul k ON k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
WHERE m.nim = '123140190'
ON CONFLICT DO NOTHING;

-- Tambahan Hands-on 1.2: tampilkan matkul ber-SKS 3 urut nama & contoh UPDATE dengan WHERE
SELECT kode, nama, sks
FROM matkul
WHERE sks = 3
ORDER BY nama;

-- SELECT sebelum UPDATE
SELECT kode, nama, sks FROM matkul WHERE kode = 'IF25-21099';
UPDATE matkul SET sks = 3 WHERE kode = 'IF25-21099';
-- SELECT sesudah UPDATE
SELECT kode, nama, sks FROM matkul WHERE kode = 'IF25-21099';

-- 3. Query KRS lengkap semester 3 dengan JOIN tiga tabel
SELECT m.nim, m.nama AS mahasiswa, k.kode, k.nama AS matkul, k.sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY m.nama, k.kode;

-- 4. Query total SKS per mahasiswa yang di atas 6, dengan GROUP BY dan HAVING
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC;
