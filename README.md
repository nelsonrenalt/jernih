# Jernih

Transparansi Dana Desa yang bisa dicek warga.

Jernih menunjukkan ke mana uang desa mengalir, dari APBDes sampai foto bukti di lapangan. Warga bisa mengecek kegiatan langsung di lokasi, bertanya tanpa nama, dan melihat jawaban perangkat desa secara terbuka. Sistem memberi tanda bila ada pola yang janggal, lengkap dengan alasannya.

Aplikasi: https://jernih-azure.vercel.app

Dibuat untuk Web Application Competition Techcomfest 2027, sub-tema Smart Governance, dan mendukung SDG 16 (Perdamaian, Keadilan, dan Kelembagaan yang Tangguh).

> Seluruh desa, nama orang, dan angka di versi ini adalah data simulasi untuk demonstrasi.

## Masalah

Dana Desa yang disalurkan pemerintah pusat sudah melampaui Rp600 triliun sejak 2015, sementara sektor desa termasuk yang paling banyak kasus korupsinya menurut pemantauan ICW. APBDes memang wajib diumumkan, tetapi biasanya hanya berupa baliho atau papan proyek: tidak bisa dicek ulang, tidak diperbarui, dan tidak bisa ditanya.

## Fitur utama

**Untuk warga**
- Ringkasan dana desa dalam bahasa sehari-hari: uang masuk, dipakai untuk apa, dan kemajuan setiap kegiatan.
- Peta kegiatan dan jejak perkembangan berfoto dari perangkat desa.
- Cek kegiatan di lokasi (sesuai, belum sesuai, tidak ditemukan), dengan tanda "dicek di lokasi" bila warga berada dalam radius 300 m dari titik kegiatan.
- Tanya atau lapor tanpa akun dan tanpa nama, lalu lacak jawabannya dengan kode.
- Data terbuka per desa dalam format CSV dan JSON.

**Untuk perangkat desa**
- Dasbor untuk memperbarui realisasi anggaran, menambah kabar kegiatan berfoto, dan menjawab pertanyaan warga.
- Papan QR siap cetak untuk ditempel di papan proyek fisik. Warga memindai kode dan langsung sampai ke halaman kegiatan.

**Sinyal kejanggalan yang bisa dijelaskan**
- Bendera merah berbasis aturan: uang cair mendahului pekerjaan, biaya per satuan di atas wajar, lama tanpa kabar, banyak sanggahan warga, lewat tenggat, dan foto bukti dipakai ulang.
- Skor Keterbukaan desa (0-100) dari empat komponen yang rumusnya ditampilkan di halaman Tentang.

## Kecerdasan buatan

Keduanya berjalan di server sendiri, tanpa layanan berbayar, dan tanpa mengirim data ke pihak lain.

1. **Analisis pola dengan Isolation Forest** (Liu, Ting & Zhou, 2008). Setiap kegiatan diubah menjadi lima fitur, lalu 200 pohon acak mengukur seberapa cepat kegiatan itu terisolasi dari yang lain. Hasilnya skor 0-100 beserta fitur yang paling menonjol. Implementasi: `src/lib/anomali.ts`.
2. **Deteksi foto dipakai ulang dengan difference hash (dHash).** Setiap foto bukti diberi sidik visual 64 bit sehingga foto yang sama tetap dikenali walau sudah dikompres atau diperkecil. Implementasi: `src/lib/sidik-foto.ts`, `src/lib/jarak-sidik.ts`.

Hasil analisis pola adalah saran untuk diperiksa, tidak mengubah skor, dan bukan tuduhan.

## Keamanan dan privasi

- Row Level Security di semua tabel; kunci anon di browser tidak diberi akses tabel apa pun. Semua baca-tulis melalui server setelah validasi.
- Kontak pelapor dienkripsi AES-256-GCM dan tidak pernah ditampilkan, termasuk ke perangkat desa. Dihapus 90 hari setelah laporan selesai.
- NIK, nomor HP, dan email di teks publik disamarkan otomatis.
- Foto unggahan diproses ulang di server: metadata dan lokasi GPS dihapus, ukuran dibatasi.
- Lokasi HP saat mengecek hanya dipakai untuk menghitung jarak; yang disimpan hanya tanda ya/tidak.
- IP tidak disimpan; pembatas laju memakai hash yang dihapus setelah 1 hari.
- Header keamanan: CSP, HSTS, COOP, Permissions-Policy. Pembatasan laju, honeypot, dan pemeriksaan kepemilikan data.

Rincian untuk pengguna ada di halaman `/privasi`.

## Aksesibilitas

Panel Tampilan menyediakan huruf tiga ukuran, tema terang/gelap, kontras tinggi, mode ramah buta warna, jarak baris lega, garis bawah tautan, dan opsi mematikan animasi. Halaman bisa dibacakan dengan suara bahasa Indonesia, laporan bisa diketik dengan suara, dan seluruh fitur bisa dipakai dengan papan ketik. Huruf memakai Atkinson Hyperlegible.

## Teknologi

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (PostgreSQL, Auth, Storage), Leaflet dengan peta OpenStreetMap/OpenTopoMap, sharp, zod, dan qrcode. Di-hosting di Vercel.

## Menjalankan secara lokal

Butuh Node.js 22.18 atau lebih baru dan sebuah proyek Supabase.

```bash
npm install
cp .env.example .env.local   # isi nilai dari Supabase
```

Jalankan berkas di `supabase/migrations` secara berurutan lewat SQL Editor Supabase (atau isi `DATABASE_URL` agar skrip yang menjalankannya), lalu:

```bash
npm run siapkan   # mengisi data simulasi dan akun demo
npm run dev
```

Buka http://localhost:3000. Tombol "Masuk sebagai demo" di halaman Masuk membuka dasbor Sekretaris Desa Sukamaju.

## Struktur

```
src/app          halaman dan rute (beranda, desa, kegiatan, lapor, lacak, dasbor, data terbuka)
src/components   komponen antarmuka
src/lib          logika: skor, bendera merah, analisis pola, privasi, akses data
src/lib/aksi     server action (laporan, pengecekan, dasbor)
src/lib/demo     pembuat data simulasi
supabase         migrasi skema database
```

## Tim

- Nelson ([@nelsonrenalt](https://github.com/nelsonrenalt))
- Devina Wiyani Cahyadi ([@devinawiyani-cahyadi](https://github.com/devinawiyani-cahyadi))

Foto ilustrasi dari Wikimedia Commons (CC BY-SA 4.0); daftar lengkap ada di halaman Tentang.
