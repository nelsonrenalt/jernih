import { createHash } from "node:crypto";
/**
 * Data simulasi untuk demo Jernih.
 * Semua nama desa dan orang di sini FIKTIF. Angka disusun mendekati
 * besaran APBDes desa di Jawa Tengah agar demo terasa nyata.
 * Tanggal dihitung relatif terhadap `sekarang` sehingga data selalu "segar".
 */

type Baris = Record<string, unknown>;

export type PaketDemo = {
  desa: Baris[];
  anggaran: Baris[];
  kegiatan: Baris[];
  kabar_kegiatan: Baris[];
  verifikasi: Baris[];
  laporan: Baris[];
  tanggapan: Baris[];
};

export const AKUN_DEMO = {
  email: "sekdes.sukamaju@desa.example",
  slugDesa: "sukamaju",
  nama: "Rina Kusumawati",
  jabatan: "Sekretaris Desa",
};

// Generator angka semu yang deterministik supaya demo selalu sama
function acak(benih: number) {
  let s = benih >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * ID tetap (gaya UUID v5) dari sebuah kunci: setelah data demo dikembalikan,
 * tautan yang sudah dibagikan dan QR yang sudah dicetak tetap mengarah ke kegiatan yang sama.
 */
function uuid(kunci: string): string {
  const h = createHash("sha256").update("jernih-demo:" + kunci).digest("hex");
  const varian = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${varian}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const HARI = 86_400_000;
function hariLalu(sekarang: Date, n: number): string {
  return new Date(sekarang.getTime() - n * HARI).toISOString();
}
function tglLalu(sekarang: Date, n: number): string {
  return hariLalu(sekarang, n).slice(0, 10);
}

type SpekKegiatan = {
  bidang: number;
  nama: string;
  deskripsi: string;
  lokasi: string;
  dx: number; // geser dari pusat desa (derajat x 1000)
  dy: number;
  volume?: number;
  satuan?: string;
  jenis?: string;
  anggaran: number;
  cairPct: number;
  progres: number;
  status: "rencana" | "berjalan" | "selesai";
  mulaiHariLalu?: number;
  targetHariLagi?: number; // negatif = sudah lewat
  foto?: string[]; // urutan foto kabar
  kabarTerakhirHariLalu?: number;
  verifikasi?: [number, number, number]; // sesuai, belum, tidak ditemukan
  sumber?: string;
  pelaksana?: string;
};

type SpekLaporan = {
  kegiatan?: number; // indeks kegiatan
  kategori: "pertanyaan" | "kejanggalan" | "kualitas" | "usulan";
  judul: string;
  isi: string;
  hariLalu: number;
  nama?: string;
  jawab?: { setelahHari: number; isi: string; selesai?: boolean };
  diproses?: boolean;
};

type SpekDesa = {
  slug: string;
  nama: string;
  kecamatan: string;
  kepala: string;
  penduduk: number;
  luas: number;
  lat: number;
  lng: number;
  pendapatan: { dd: number; add: number; bhp: number; pades: number; bankeu: number };
  realisasiPct: number; // realisasi belanja keseluruhan
  anggaranDiperbaruiHariLalu: number;
  kegiatan: SpekKegiatan[];
  laporan: SpekLaporan[];
};

const DESA: SpekDesa[] = [
  {
    slug: "sukamaju",
    nama: "Sukamaju",
    kecamatan: "Bergas",
    kepala: "Bambang Sutrisno",
    penduduk: 6842,
    luas: 5.12,
    lat: -7.1932,
    lng: 110.4187,
    pendapatan: { dd: 1_018_000_000, add: 586_000_000, bhp: 74_500_000, pades: 48_000_000, bankeu: 150_000_000 },
    realisasiPct: 0.78,
    anggaranDiperbaruiHariLalu: 6,
    kegiatan: [
      {
        bidang: 2, nama: "Jalan rabat beton Dusun Krajan RT 03", lokasi: "Dusun Krajan, RT 03/RW 01",
        deskripsi: "Pengecoran jalan lingkungan lebar 3 meter, tebal 15 cm, menggantikan jalan tanah yang becek saat hujan.",
        dx: 3, dy: -2, volume: 320, satuan: "m", jenis: "jalan_rabat_beton", anggaran: 371_200_000,
        cairPct: 0.86, progres: 52, status: "berjalan", mulaiHariLalu: 74, targetHariLagi: 20,
        foto: ["/foto/irigasi-proses-2.webp", "/foto/jalan-rabat-selesai.webp"], kabarTerakhirHariLalu: 12,
        verifikasi: [3, 3, 1],
      },
      {
        bidang: 2, nama: "Saluran drainase Jalan Kenanga", lokasi: "Dusun Ngemplak, sepanjang Jl. Kenanga",
        deskripsi: "Saluran pasangan batu kali dengan tutup beton untuk mencegah genangan di jalan utama dusun.",
        dx: -4, dy: 1, volume: 210, satuan: "m", jenis: "drainase", anggaran: 197_400_000,
        cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 160, targetHariLagi: -60,
        foto: ["/foto/irigasi-proses.webp", "/foto/irigasi-selesai.webp"], kabarTerakhirHariLalu: 58,
        verifikasi: [4, 1, 0],
      },
      {
        bidang: 2, nama: "Sumur bor dan tandon air bersih Dusun Ngemplak", lokasi: "Dusun Ngemplak, dekat mushola Al-Ikhlas",
        deskripsi: "Sumur bor kedalaman 80 meter, pompa, tower dan tandon 5.000 liter untuk 120 KK yang kesulitan air saat kemarau.",
        dx: -2, dy: 4, volume: 1, satuan: "unit", jenis: "sumur_bor", anggaran: 96_500_000,
        cairPct: 0.7, progres: 72, status: "berjalan", mulaiHariLalu: 45, targetHariLagi: 25,
        foto: ["/foto/sumber-air.webp", "/foto/air-bersih.webp"], kabarTerakhirHariLalu: 4,
        verifikasi: [5, 0, 0],
      },
      {
        bidang: 2, nama: "Rehabilitasi gedung Posyandu Melati", lokasi: "Dusun Krajan, samping balai RW 02",
        deskripsi: "Perbaikan atap, lantai keramik, dan ruang timbang balita.",
        dx: 1, dy: 3, volume: 1, satuan: "unit", jenis: "gedung", anggaran: 78_000_000,
        cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 200, targetHariLagi: -120,
        foto: ["/foto/posyandu.webp", "/foto/posyandu-kegiatan.webp"], kabarTerakhirHariLalu: 118,
        verifikasi: [6, 0, 0],
      },
      {
        bidang: 4, nama: "Pelatihan pengolahan kopi untuk Kelompok Wanita Tani", lokasi: "Balai Desa Sukamaju",
        deskripsi: "Pelatihan sangrai, pengemasan, dan pemasaran daring untuk 25 anggota KWT Sekar Arum.",
        dx: 0, dy: 0, anggaran: 24_500_000, cairPct: 1, progres: 100, status: "selesai",
        mulaiHariLalu: 95, targetHariLagi: -80, foto: ["/foto/posyandu-kegiatan.webp"], kabarTerakhirHariLalu: 80,
        verifikasi: [2, 0, 0],
      },
      {
        bidang: 5, nama: "BLT Dana Desa untuk 30 keluarga penerima", lokasi: "Seluruh dusun",
        deskripsi: "Bantuan langsung tunai Rp300.000 per bulan selama 12 bulan untuk 30 keluarga miskin ekstrem.",
        dx: 0, dy: 0, anggaran: 108_000_000, cairPct: 0.92, progres: 92, status: "berjalan",
        mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 9, sumber: "Dana Desa", pelaksana: "Pemerintah Desa",
      },
      {
        bidang: 2, nama: "Talud penahan tebing Sungai Kalisari", lokasi: "Dusun Wonosari, tepi Sungai Kalisari",
        deskripsi: "Talud pasangan batu sepanjang 60 meter untuk melindungi 8 rumah dari longsor tebing sungai.",
        dx: 5, dy: 4, volume: 60, satuan: "m", jenis: "talud", anggaran: 86_400_000,
        cairPct: 0, progres: 0, status: "rencana", targetHariLagi: 120,
      },
    ],
    laporan: [
      {
        kegiatan: 0, kategori: "kejanggalan", judul: "Jalan Krajan baru separuh tapi katanya dana hampir habis",
        isi: "Saya lewat setiap hari, pengecoran baru sampai depan rumah Pak RT. Di papan proyek tertulis 320 meter. Mohon dijelaskan dana yang sudah keluar dipakai untuk apa saja.",
        hariLalu: 9, jawab: { setelahHari: 2, isi: "Terima kasih atas pertanyaannya. Dana yang sudah cair termasuk pembelian semen, besi, dan batu split untuk seluruh 320 meter yang sudah kami stok di gudang dusun. Pengecoran tahap 2 dimulai minggu depan setelah musim hujan reda. Foto stok material sudah kami unggah di halaman kegiatan." },
      },
      {
        kegiatan: 1, kategori: "kualitas", judul: "Tutup saluran Jl. Kenanga ada yang retak",
        isi: "Dua tutup beton di depan warung Bu Sari sudah retak padahal baru beberapa bulan. Takut membahayakan anak-anak.",
        hariLalu: 21, nama: "Agus P.", jawab: { setelahHari: 3, isi: "Sudah kami cek bersama pelaksana. Dua tutup diganti dengan biaya pemeliharaan dari pelaksana (masih masa garansi). Penggantian selesai 14 hari lalu.", selesai: true },
      },
      {
        kategori: "pertanyaan", judul: "Kapan pendaftaran BLT tahun depan dibuka?",
        isi: "Ibu saya lansia dan tinggal sendiri. Bagaimana caranya supaya bisa didata untuk BLT Dana Desa tahun depan?",
        hariLalu: 4, diproses: true,
      },
      {
        kegiatan: 2, kategori: "usulan", judul: "Usul jadwal giliran air dari tandon",
        isi: "Supaya adil, mohon dibuat jadwal giliran pengisian untuk RT 04 dan RT 05 kalau kemarau.",
        hariLalu: 1,
      },
    ],
  },
  {
    slug: "kalitirta",
    nama: "Kalitirta",
    kecamatan: "Ungaran Barat",
    kepala: "Sri Handayani",
    penduduk: 5310,
    luas: 4.38,
    lat: -7.1418,
    lng: 110.3842,
    pendapatan: { dd: 962_000_000, add: 548_000_000, bhp: 81_000_000, pades: 112_000_000, bankeu: 100_000_000 },
    realisasiPct: 0.86,
    anggaranDiperbaruiHariLalu: 3,
    kegiatan: [
      { bidang: 2, nama: "Jalan rabat beton Dusun Gintungan", lokasi: "Dusun Gintungan", deskripsi: "Jalan lebar 3 meter menuju area persawahan.", dx: 2, dy: 2, volume: 280, satuan: "m", jenis: "jalan_rabat_beton", anggaran: 313_600_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 150, targetHariLagi: -50, foto: ["/foto/irigasi-proses-2.webp", "/foto/jalan-rabat-selesai.webp"], kabarTerakhirHariLalu: 48, verifikasi: [8, 1, 0] },
      { bidang: 2, nama: "Drainase lingkungan RW 03", lokasi: "RW 03", deskripsi: "Saluran pasangan batu untuk mencegah banjir lokal.", dx: -3, dy: 1, volume: 180, satuan: "m", jenis: "drainase", anggaran: 113_400_000, cairPct: 0.6, progres: 65, status: "berjalan", mulaiHariLalu: 30, targetHariLagi: 30, foto: ["/foto/irigasi-proses.webp"], kabarTerakhirHariLalu: 3, verifikasi: [4, 0, 0] },
      { bidang: 2, nama: "Jamban sehat untuk 20 keluarga", lokasi: "Dusun Kalisat", deskripsi: "Pembangunan jamban sehat untuk keluarga yang belum memiliki sanitasi layak.", dx: 1, dy: -3, volume: 20, satuan: "unit", jenis: "jamban", anggaran: 90_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 120, targetHariLagi: -40, foto: ["/foto/air-bersih-2.webp"], kabarTerakhirHariLalu: 40, verifikasi: [5, 0, 0] },
      { bidang: 4, nama: "Pelatihan pemasaran digital UMKM", lokasi: "Balai Desa Kalitirta", deskripsi: "Pelatihan foto produk dan toko daring untuk 30 pelaku UMKM.", dx: 0, dy: 0, anggaran: 18_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 70, targetHariLagi: -60, foto: ["/foto/posyandu-kegiatan.webp"], kabarTerakhirHariLalu: 60, verifikasi: [3, 0, 0] },
      { bidang: 5, nama: "BLT Dana Desa untuk 24 keluarga", lokasi: "Seluruh dusun", deskripsi: "Rp300.000 per bulan untuk 24 keluarga penerima.", dx: 0, dy: 0, anggaran: 86_400_000, cairPct: 0.92, progres: 92, status: "berjalan", mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 8, pelaksana: "Pemerintah Desa" },
    ],
    laporan: [
      { kegiatan: 1, kategori: "pertanyaan", judul: "Apakah saluran RW 03 sampai ke ujung gang?", isi: "Mohon info apakah saluran juga dibangun sampai ujung gang dekat makam.", hariLalu: 12, jawab: { setelahHari: 1, isi: "Ya, sampai ujung gang. Total 180 meter sesuai papan proyek; peta jalurnya ada di halaman kegiatan.", selesai: true } },
      { kategori: "usulan", judul: "Lampu penerangan di jalan sawah", isi: "Usul tahun depan dipasang lampu tenaga surya di jalan sawah Gintungan.", hariLalu: 6, jawab: { setelahHari: 2, isi: "Usulan dicatat untuk Musyawarah Desa perencanaan tahun depan. Terima kasih." } },
    ],
  },
  {
    slug: "tegalwening",
    nama: "Tegalwening",
    kecamatan: "Bawen",
    kepala: "Suparno",
    penduduk: 4975,
    luas: 6.04,
    lat: -7.2441,
    lng: 110.4352,
    pendapatan: { dd: 934_000_000, add: 512_000_000, bhp: 62_000_000, pades: 21_000_000, bankeu: 0 },
    realisasiPct: 0.71,
    anggaranDiperbaruiHariLalu: 97,
    kegiatan: [
      { bidang: 2, nama: "Jalan rabat beton Dusun Pucung", lokasi: "Dusun Pucung", deskripsi: "Jalan lebar 3 meter menghubungkan dua dusun.", dx: 2, dy: -1, volume: 250, satuan: "m", jenis: "jalan_rabat_beton", anggaran: 412_500_000, cairPct: 0.95, progres: 40, status: "berjalan", mulaiHariLalu: 140, targetHariLagi: -15, foto: ["/foto/irigasi-proses-2.webp"], kabarTerakhirHariLalu: 96, verifikasi: [1, 3, 2] },
      { bidang: 2, nama: "Talud saluran irigasi Dusun Krajan", lokasi: "Dusun Krajan", deskripsi: "Talud saluran irigasi sawah.", dx: -2, dy: 2, volume: 90, satuan: "m", jenis: "talud", anggaran: 131_400_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 210, targetHariLagi: -110, foto: ["/foto/irigasi-selesai.webp"], kabarTerakhirHariLalu: 110, verifikasi: [3, 1, 0] },
      { bidang: 2, nama: "Rehab rumah tidak layak huni (6 unit)", lokasi: "Beberapa dusun", deskripsi: "Perbaikan atap, dinding, dan lantai rumah warga kurang mampu.", dx: 1, dy: 3, volume: 6, satuan: "unit", jenis: "rehab_rumah", anggaran: 120_000_000, cairPct: 0.8, progres: 50, status: "berjalan", mulaiHariLalu: 100, targetHariLagi: 10, kabarTerakhirHariLalu: 70, verifikasi: [1, 1, 1] },
      { bidang: 5, nama: "BLT Dana Desa untuk 28 keluarga", lokasi: "Seluruh dusun", deskripsi: "Rp300.000 per bulan untuk 28 keluarga penerima.", dx: 0, dy: 0, anggaran: 100_800_000, cairPct: 0.75, progres: 75, status: "berjalan", mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 55, pelaksana: "Pemerintah Desa" },
    ],
    laporan: [
      { kegiatan: 0, kategori: "kejanggalan", judul: "Proyek jalan Pucung berhenti sejak September", isi: "Material sudah tidak ada di lokasi dan pekerja tidak datang lagi. Jalan baru dicor sebagian.", hariLalu: 38 },
      { kegiatan: 2, kategori: "pertanyaan", judul: "Siapa saja penerima rehab rumah?", isi: "Mohon daftar penerima rehab rumah diumumkan supaya warga tahu.", hariLalu: 25, diproses: true },
      { kategori: "pertanyaan", judul: "Laporan realisasi semester 1 belum ada", isi: "Di papan informasi balai desa belum ada laporan realisasi semester pertama.", hariLalu: 16 },
    ],
  },
  {
    slug: "sumberlintang",
    nama: "Sumberlintang",
    kecamatan: "Tuntang",
    kepala: "Hadi Purnomo",
    penduduk: 4420,
    luas: 3.91,
    lat: -7.2706,
    lng: 110.4988,
    pendapatan: { dd: 905_000_000, add: 497_000_000, bhp: 58_000_000, pades: 36_000_000, bankeu: 75_000_000 },
    realisasiPct: 0.8,
    anggaranDiperbaruiHariLalu: 18,
    kegiatan: [
      { bidang: 2, nama: "Jalan rabat beton Dusun Ngablak", lokasi: "Dusun Ngablak", deskripsi: "Jalan lebar 3 meter ke dermaga perahu Rawa Pening.", dx: 3, dy: 1, volume: 300, satuan: "m", jenis: "jalan_rabat_beton", anggaran: 336_000_000, cairPct: 0.7, progres: 68, status: "berjalan", mulaiHariLalu: 60, targetHariLagi: 15, foto: ["/foto/irigasi-proses-2.webp", "/foto/jalan-rabat-selesai.webp"], kabarTerakhirHariLalu: 10, verifikasi: [4, 1, 0] },
      { bidang: 2, nama: "Drainase Jalan Lingkar Desa", lokasi: "Jalan lingkar desa", deskripsi: "Saluran untuk mengurangi luapan saat hujan deras.", dx: -2, dy: -2, volume: 160, satuan: "m", jenis: "drainase", anggaran: 102_400_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 130, targetHariLagi: -70, foto: ["/foto/irigasi-selesai.webp"], kabarTerakhirHariLalu: 70, verifikasi: [3, 0, 0] },
      { bidang: 2, nama: "Sumur bor Dusun Tlogo", lokasi: "Dusun Tlogo", deskripsi: "Sumur bor dan tandon untuk 90 KK.", dx: 1, dy: 3, volume: 1, satuan: "unit", jenis: "sumur_bor", anggaran: 88_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 180, targetHariLagi: -100, foto: ["/foto/air-bersih.webp"], kabarTerakhirHariLalu: 100, verifikasi: [4, 0, 0] },
      { bidang: 2, nama: "Jamban sehat untuk 15 keluarga", lokasi: "Dusun Ngablak", deskripsi: "Jamban sehat bagi keluarga tanpa sanitasi layak.", dx: 2, dy: -3, volume: 15, satuan: "unit", jenis: "jamban", anggaran: 69_000_000, cairPct: 0.5, progres: 55, status: "berjalan", mulaiHariLalu: 35, targetHariLagi: 40, foto: ["/foto/air-bersih-2.webp"], kabarTerakhirHariLalu: 14, verifikasi: [2, 0, 0] },
      { bidang: 5, nama: "BLT Dana Desa untuk 22 keluarga", lokasi: "Seluruh dusun", deskripsi: "Rp300.000 per bulan untuk 22 keluarga penerima.", dx: 0, dy: 0, anggaran: 79_200_000, cairPct: 0.92, progres: 92, status: "berjalan", mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 9, pelaksana: "Pemerintah Desa" },
    ],
    laporan: [
      { kegiatan: 0, kategori: "kualitas", judul: "Cor jalan Ngablak terlihat tipis di tepi", isi: "Di bagian tepi dekat parit, tebal cor terlihat kurang dari 15 cm.", hariLalu: 15, jawab: { setelahHari: 5, isi: "Kami ukur bersama BPD: tebal tengah 15 cm, tepi 12 cm karena kemiringan. Bagian tepi akan ditambah 3 cm pada tahap akhir." } },
      { kategori: "pertanyaan", judul: "Berapa hasil sewa tanah kas desa?", isi: "Mohon dirinci pendapatan dari sewa tanah bengkok tahun ini.", hariLalu: 7 },
    ],
  },
  {
    slug: "banyuasri",
    nama: "Banyuasri",
    kecamatan: "Banyubiru",
    kepala: "Dwi Lestari",
    penduduk: 3985,
    luas: 4.7,
    lat: -7.3012,
    lng: 110.4021,
    pendapatan: { dd: 884_000_000, add: 472_000_000, bhp: 55_000_000, pades: 64_000_000, bankeu: 50_000_000 },
    realisasiPct: 0.83,
    anggaranDiperbaruiHariLalu: 9,
    kegiatan: [
      { bidang: 2, nama: "Jalan paving Dusun Sepakung", lokasi: "Dusun Sepakung", deskripsi: "Paving block untuk jalan lingkungan sepanjang 400 m2.", dx: 2, dy: 1, volume: 400, satuan: "m²", jenis: "jalan_paving", anggaran: 74_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 90, targetHariLagi: -40, foto: ["/foto/jalan-rabat-selesai.webp"], kabarTerakhirHariLalu: 40, verifikasi: [5, 0, 0] },
      { bidang: 2, nama: "Drainase Dusun Kebondalem", lokasi: "Dusun Kebondalem", deskripsi: "Saluran air sepanjang jalan dusun.", dx: -3, dy: 2, volume: 140, satuan: "m", jenis: "drainase", anggaran: 89_600_000, cairPct: 0.55, progres: 60, status: "berjalan", mulaiHariLalu: 40, targetHariLagi: 25, foto: ["/foto/irigasi-proses.webp"], kabarTerakhirHariLalu: 6, verifikasi: [3, 0, 0] },
      { bidang: 2, nama: "Rehab rumah tidak layak huni (4 unit)", lokasi: "Beberapa dusun", deskripsi: "Perbaikan rumah warga kurang mampu.", dx: 1, dy: -2, volume: 4, satuan: "unit", jenis: "rehab_rumah", anggaran: 80_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 120, targetHariLagi: -60, foto: ["/foto/posyandu.webp"], kabarTerakhirHariLalu: 60, verifikasi: [4, 0, 0] },
      { bidang: 2, nama: "Talud tepi jalan Dusun Kebondalem", lokasi: "Dusun Kebondalem", deskripsi: "Talud penahan tanah sepanjang 70 m.", dx: -1, dy: 3, volume: 70, satuan: "m", jenis: "talud", anggaran: 98_000_000, cairPct: 0.4, progres: 45, status: "berjalan", mulaiHariLalu: 30, targetHariLagi: 35, foto: ["/foto/irigasi-proses-2.webp"], kabarTerakhirHariLalu: 11, verifikasi: [2, 0, 0] },
      { bidang: 5, nama: "BLT Dana Desa untuk 20 keluarga", lokasi: "Seluruh dusun", deskripsi: "Rp300.000 per bulan untuk 20 keluarga penerima.", dx: 0, dy: 0, anggaran: 72_000_000, cairPct: 0.92, progres: 92, status: "berjalan", mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 9, pelaksana: "Pemerintah Desa" },
    ],
    laporan: [
      { kegiatan: 1, kategori: "pertanyaan", judul: "Sisa material drainase disimpan di mana?", isi: "Mohon info supaya warga bisa ikut menjaga.", hariLalu: 10, jawab: { setelahHari: 1, isi: "Disimpan di gudang balai dusun Kebondalem, kunci dipegang Ketua TPK dan Kadus.", selesai: true } },
    ],
  },
  {
    slug: "ngadiwangi",
    nama: "Ngadiwangi",
    kecamatan: "Getasan",
    kepala: "Slamet Riyadi",
    penduduk: 3620,
    luas: 7.85,
    lat: -7.3784,
    lng: 110.4235,
    pendapatan: { dd: 948_000_000, add: 455_000_000, bhp: 49_000_000, pades: 30_000_000, bankeu: 120_000_000 },
    realisasiPct: 0.74,
    anggaranDiperbaruiHariLalu: 41,
    kegiatan: [
      { bidang: 2, nama: "Jalan rabat beton menuju kebun sayur", lokasi: "Dusun Ngaduman", deskripsi: "Jalan produksi untuk angkutan hasil kebun.", dx: 3, dy: 2, volume: 260, satuan: "m", jenis: "jalan_rabat_beton", anggaran: 291_200_000, cairPct: 0.8, progres: 70, status: "berjalan", mulaiHariLalu: 80, targetHariLagi: 10, foto: ["/foto/irigasi-proses-2.webp"], kabarTerakhirHariLalu: 33, verifikasi: [3, 1, 0] },
      { bidang: 2, nama: "Sumur bor dan pipanisasi Dusun Selo", lokasi: "Dusun Selo", deskripsi: "Sumur bor dengan pipa distribusi ke 70 rumah.", dx: -2, dy: -3, volume: 1, satuan: "unit", jenis: "sumur_bor", anggaran: 142_000_000, cairPct: 1, progres: 85, status: "berjalan", mulaiHariLalu: 110, targetHariLagi: -5, foto: ["/foto/sumber-air.webp"], kabarTerakhirHariLalu: 50, verifikasi: [2, 2, 0] },
      { bidang: 2, nama: "Jamban sehat untuk 12 keluarga", lokasi: "Dusun Selo", deskripsi: "Jamban sehat untuk keluarga kurang mampu.", dx: -1, dy: 2, volume: 12, satuan: "unit", jenis: "jamban", anggaran: 55_200_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 140, targetHariLagi: -80, foto: ["/foto/air-bersih-2.webp"], kabarTerakhirHariLalu: 80, verifikasi: [3, 0, 0] },
      { bidang: 4, nama: "Pelatihan budidaya sayur organik", lokasi: "Balai Desa Ngadiwangi", deskripsi: "Pelatihan untuk 40 petani muda.", dx: 0, dy: 0, anggaran: 22_000_000, cairPct: 1, progres: 100, status: "selesai", mulaiHariLalu: 100, targetHariLagi: -90, kabarTerakhirHariLalu: 90 },
      { bidang: 5, nama: "BLT Dana Desa untuk 26 keluarga", lokasi: "Seluruh dusun", deskripsi: "Rp300.000 per bulan untuk 26 keluarga penerima.", dx: 0, dy: 0, anggaran: 93_600_000, cairPct: 0.83, progres: 83, status: "berjalan", mulaiHariLalu: 340, targetHariLagi: 20, kabarTerakhirHariLalu: 38, pelaksana: "Pemerintah Desa" },
    ],
    laporan: [
      { kegiatan: 1, kategori: "kejanggalan", judul: "Air sumur bor Selo belum mengalir ke RT 02", isi: "Pipa sudah terpasang tapi air belum mengalir sama sekali ke RT 02.", hariLalu: 20, jawab: { setelahHari: 9, isi: "Pompa kedua masih menunggu pemasangan listrik dari PLN. Target mengalir akhir bulan ini." } },
      { kategori: "pertanyaan", judul: "Rincian honor perangkat desa", isi: "Mohon rincian penghasilan tetap dan tunjangan perangkat desa tahun ini.", hariLalu: 11 },
    ],
  },
];

const BIDANG_PORSI: Record<number, { porsi: number; uraian: string[] }> = {
  1: { porsi: 0.31, uraian: ["Penghasilan tetap & tunjangan perangkat desa", "Operasional kantor desa", "Tunjangan dan operasional BPD"] },
  2: { porsi: 0.0, uraian: [] }, // diisi dari kegiatan
  3: { porsi: 0.05, uraian: ["Pembinaan keamanan & ketertiban (Linmas)", "Pembinaan PKK dan karang taruna"] },
  4: { porsi: 0.0, uraian: [] },
  5: { porsi: 0.0, uraian: [] },
};

export function buatDataDemo(sekarang = new Date()): PaketDemo {
  const paket: PaketDemo = { desa: [], anggaran: [], kegiatan: [], kabar_kegiatan: [], verifikasi: [], laporan: [], tanggapan: [] };
  let nomorKode = 0;

  DESA.forEach((d, iDesa) => {
    const rnd = acak(1000 + iDesa * 97);
    const desaId = uuid(`desa:${d.slug}`);
    const diperbarui = hariLalu(sekarang, d.anggaranDiperbaruiHariLalu);
    paket.desa.push({
      id: desaId, slug: d.slug, nama: d.nama, kecamatan: d.kecamatan, kabupaten: "Kabupaten Semarang",
      provinsi: "Jawa Tengah", kepala_desa: d.kepala, penduduk: d.penduduk, luas_km2: d.luas,
      lat: d.lat, lng: d.lng, tahun: sekarang.getFullYear(), apbdes_terbit: tglLalu(sekarang, 330),
      updated_at: diperbarui,
    });

    // --- Pendapatan
    const p = d.pendapatan;
    const totalPendapatan = p.dd + p.add + p.bhp + p.pades + p.bankeu;
    const sumberList: [string, string, number, number][] = [
      ["dd", "Dana Desa", p.dd, 1],
      ["add", "Alokasi Dana Desa", p.add, 0.9],
      ["bhp", "Bagi hasil pajak & retribusi daerah", p.bhp, 0.75],
      ["pades", "Pendapatan asli desa (sewa tanah kas, BUMDes)", p.pades, 0.8],
      ["bankeu", "Bantuan keuangan provinsi", p.bankeu, 0.6],
    ];
    sumberList.forEach(([kat, uraian, nilai, rasio], i) => {
      if (!nilai) return;
      paket.anggaran.push({
        desa_id: desaId, tahun: sekarang.getFullYear(), jenis: "pendapatan", kategori: kat, uraian,
        anggaran: nilai, realisasi: Math.round(nilai * Math.min(1, rasio * (d.realisasiPct + 0.12))),
        urutan: i, updated_at: diperbarui,
      });
    });

    // --- Kegiatan (mengisi belanja bidang 2, 4, 5)
    const belanjaKegiatan: Record<number, { anggaran: number; realisasi: number }> = {};
    const idKegiatan: string[] = [];
    d.kegiatan.forEach((k, iK) => {
      const kegId = uuid(`kegiatan:${d.slug}:${iK}`);
      const danaCair = Math.round(k.anggaran * k.cairPct);
      (belanjaKegiatan[k.bidang] ??= { anggaran: 0, realisasi: 0 });
      belanjaKegiatan[k.bidang].anggaran += k.anggaran;
      belanjaKegiatan[k.bidang].realisasi += danaCair;
      const kabarHari = k.kabarTerakhirHariLalu ?? 30;
      paket.kegiatan.push({
        id: kegId, desa_id: desaId, bidang: k.bidang, nama: k.nama, deskripsi: k.deskripsi, lokasi: k.lokasi,
        lat: k.dx || k.dy ? d.lat + k.dy / 1000 : d.lat, lng: k.dx || k.dy ? d.lng + k.dx / 1000 : d.lng,
        volume: k.volume ?? null, satuan: k.satuan ?? null, jenis_standar: k.jenis ?? null,
        anggaran: k.anggaran, dana_cair: danaCair, progres: k.progres,
        sumber_dana: k.sumber ?? (k.bidang === 5 ? "Dana Desa" : rnd() > 0.3 ? "Dana Desa" : "Alokasi Dana Desa"),
        pelaksana: k.pelaksana ?? "TPK Desa " + d.nama,
        mulai: k.mulaiHariLalu ? tglLalu(sekarang, k.mulaiHariLalu) : null,
        target_selesai: k.targetHariLagi !== undefined ? tglLalu(sekarang, -k.targetHariLagi) : null,
        status: k.status, foto_sampul: k.foto?.[k.foto.length - 1] ?? null,
        updated_at: hariLalu(sekarang, k.status === "rencana" ? 20 : kabarHari),
      });

      // Kabar perkembangan: dari mulai hingga kabar terakhir
      if (k.status !== "rencana" && k.mulaiHariLalu) {
        const langkah = k.status === "selesai" ? 3 : Math.max(2, Math.min(4, Math.round(k.progres / 25)));
        for (let s = 1; s <= langkah; s++) {
          const t = s / langkah;
          const hari = Math.round(k.mulaiHariLalu - (k.mulaiHariLalu - kabarHari) * t);
          const prog = Math.round(k.progres * t);
          const fotoIdx = k.foto ? Math.min(k.foto.length - 1, Math.floor(t * k.foto.length - 0.01)) : -1;
          paket.kabar_kegiatan.push({
            kegiatan_id: kegId, tanggal: tglLalu(sekarang, hari), progres: prog,
            dana_cair: Math.round(danaCair * Math.min(1, t * 1.1)),
            catatan: catatanKabar(k, prog, s === langkah),
            foto: fotoIdx >= 0 && (s === langkah || s % 2 === 0 || langkah <= 2) ? k.foto![fotoIdx] : null,
            oleh: s === langkah && iDesa === 0 ? AKUN_DEMO.nama : "Ketua TPK",
            created_at: hariLalu(sekarang, hari),
          });
        }
      }

      // Verifikasi warga
      if (k.verifikasi) {
        const [a, b, c] = k.verifikasi;
        const daftar: [string, number][] = [["sesuai", a], ["belum_sesuai", b], ["tidak_ditemukan", c]];
        let n = 0;
        for (const [nilai, jml] of daftar) {
          for (let j = 0; j < jml; j++) {
            n++;
            paket.verifikasi.push({
              kegiatan_id: kegId, penilaian: nilai,
              catatan: catatanVerifikasi(nilai, k, rnd),
              foto: null, sidik: `demo-${iDesa}-${iK}-${n}`,
              di_lokasi: n % 3 !== 0, // sebagian besar warga mengecek langsung di lokasi
              created_at: hariLalu(sekarang, Math.round(2 + rnd() * Math.min(40, kabarHari + 10))),
            });
          }
        }
      }
      idKegiatan[iK] = kegId;
    });

    // --- Belanja per bidang
    const pagu = totalPendapatan + 60_000_000; // + SiLPA tahun lalu
    const belanja2 = belanjaKegiatan[2]?.anggaran ?? 0;
    const belanja4 = belanjaKegiatan[4]?.anggaran ?? 0;
    const belanja5 = belanjaKegiatan[5]?.anggaran ?? 0;
    const sisa = pagu - belanja2 - belanja4 - belanja5;
    let urutan = 0;
    const tambahBelanja = (bidang: number, uraian: string, nilai: number, realisasi: number) => {
      paket.anggaran.push({
        desa_id: desaId, tahun: sekarang.getFullYear(), jenis: "belanja", kategori: String(bidang), uraian,
        anggaran: Math.max(0, Math.round(nilai / 1000) * 1000), realisasi: Math.max(0, Math.round(realisasi / 1000) * 1000),
        urutan: urutan++, updated_at: diperbarui,
      });
    };
    const b1 = sisa * 0.82;
    const b3 = sisa * 0.1;
    const b4tambahan = sisa - b1 - b3;
    const porsi1 = [0.62, 0.28, 0.1];
    BIDANG_PORSI[1].uraian.forEach((u, i) => tambahBelanja(1, u, b1 * porsi1[i], b1 * porsi1[i] * (d.realisasiPct + 0.08)));
    BIDANG_PORSI[3].uraian.forEach((u, i) => tambahBelanja(3, u, b3 * (i ? 0.45 : 0.55), b3 * (i ? 0.45 : 0.55) * d.realisasiPct));
    d.kegiatan.forEach((k) => {
      if (k.bidang === 1 || k.bidang === 3) return;
      tambahBelanja(k.bidang, k.nama, k.anggaran, k.anggaran * k.cairPct);
    });
    tambahBelanja(4, "Dukungan BUMDes dan ketahanan pangan", b4tambahan, b4tambahan * d.realisasiPct);
    paket.anggaran.push({
      desa_id: desaId, tahun: sekarang.getFullYear(), jenis: "pembiayaan", kategori: "silpa",
      uraian: "Sisa lebih anggaran tahun lalu (SiLPA)", anggaran: 60_000_000, realisasi: 60_000_000,
      urutan: 0, updated_at: diperbarui,
    });

    // --- Laporan warga
    d.laporan.forEach((l) => {
      nomorKode++;
      const lapId = uuid(`laporan:${d.slug}:${nomorKode}`);
      const dibuat = hariLalu(sekarang, l.hariLalu);
      const dijawab = l.jawab ? hariLalu(sekarang, Math.max(0, l.hariLalu - l.jawab.setelahHari)) : null;
      const keg = l.kegiatan !== undefined ? idKegiatan[l.kegiatan] : null;
      paket.laporan.push({
        id: lapId, kode: kodeDemo(nomorKode), desa_id: desaId, kegiatan_id: keg ?? null, kategori: l.kategori,
        judul: l.judul, isi: l.isi, foto: null, anonim: !l.nama, nama_tampil: l.nama ?? null,
        status: l.jawab ? (l.jawab.selesai ? "selesai" : "ditanggapi") : l.diproses ? "diproses" : "diterima",
        created_at: dibuat, ditanggapi_at: dijawab,
      });
      if (l.jawab) {
        paket.tanggapan.push({
          laporan_id: lapId, isi: l.jawab.isi,
          oleh: iDesa === 0 ? AKUN_DEMO.nama : d.kepala, jabatan: iDesa === 0 ? AKUN_DEMO.jabatan : "Kepala Desa",
          created_at: dijawab,
        });
      }
    });
  });

  return paket;
}

function kodeDemo(n: number): string {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  return `JRN-${huruf[(n * 7) % huruf.length]}${huruf[(n * 11) % huruf.length]}${String(1000 + n * 37).slice(-4)}`;
}

function catatanKabar(k: SpekKegiatan, prog: number, terakhir: boolean): string {
  if (k.bidang === 5) return terakhir ? `Penyaluran bulan ini selesai. Total tersalurkan ${prog}%.` : `Penyaluran tahap berjalan, ${prog}% tersalurkan.`;
  if (k.bidang === 4) return terakhir ? "Kegiatan selesai dilaksanakan, daftar hadir dan dokumentasi terlampir." : "Persiapan materi dan pendaftaran peserta.";
  if (prog >= 100) return "Pekerjaan selesai 100% dan sudah diserahterimakan kepada warga.";
  if (prog < 30) return "Pengadaan material dan persiapan lokasi.";
  if (prog < 60) return `Pekerjaan berjalan, kemajuan fisik ${prog}%.`;
  return `Pekerjaan memasuki tahap akhir, kemajuan fisik ${prog}%.`;
}

function catatanVerifikasi(nilai: string, k: SpekKegiatan, rnd: () => number): string {
  const opsi: Record<string, string[]> = {
    sesuai: ["Sudah saya lihat, sesuai papan proyek.", "Bagus, sudah bisa dipakai.", "Sesuai, pengerjaan rapi.", ""],
    belum_sesuai: [
      k.satuan === "m" ? "Panjangnya belum sampai seperti di papan." : "Belum sesuai keterangan.",
      "Pengerjaan berhenti beberapa minggu.",
      "Kualitas kurang, ada bagian yang sudah retak.",
    ],
    tidak_ditemukan: ["Saya cari di lokasi tapi tidak menemukan pekerjaan baru.", "Lokasi masih seperti dulu."],
  };
  const list = opsi[nilai];
  return list[Math.floor(rnd() * list.length)];
}
