import type { KategoriLaporan, Penilaian, StatusKegiatan, StatusLaporan } from "./types";

/**
 * Kamus istilah: label sehari-hari untuk warga, dengan istilah resmi sebagai keterangan.
 */
export const BIDANG: Record<number, { nama: string; singkat: string; contoh: string }> = {
  1: { nama: "Penyelenggaraan Pemerintahan Desa", singkat: "Pemerintahan", contoh: "gaji perangkat, kantor desa, administrasi" },
  2: { nama: "Pelaksanaan Pembangunan Desa", singkat: "Pembangunan", contoh: "jalan, saluran air, posyandu, sumur" },
  3: { nama: "Pembinaan Kemasyarakatan", singkat: "Kemasyarakatan", contoh: "keamanan, kegiatan pemuda, PKK" },
  4: { nama: "Pemberdayaan Masyarakat", singkat: "Pemberdayaan", contoh: "pelatihan, bantuan UMKM, pertanian" },
  5: { nama: "Penanggulangan Bencana & Keadaan Mendesak", singkat: "Darurat & BLT", contoh: "BLT Dana Desa, bencana" },
};

export const SUMBER: Record<string, { nama: string; jelas: string }> = {
  dd: { nama: "Dana Desa", jelas: "dari APBN (pemerintah pusat)" },
  add: { nama: "Alokasi Dana Desa", jelas: "dari APBD kabupaten" },
  bhp: { nama: "Bagi Hasil Pajak & Retribusi", jelas: "bagian pajak daerah" },
  pades: { nama: "Pendapatan Asli Desa", jelas: "hasil usaha & aset desa" },
  bankeu: { nama: "Bantuan Keuangan", jelas: "dari provinsi/kabupaten" },
};

export const STATUS_KEGIATAN: Record<StatusKegiatan, string> = {
  rencana: "Direncanakan",
  berjalan: "Sedang dikerjakan",
  selesai: "Selesai",
};

export const STATUS_LAPORAN: Record<StatusLaporan, { label: string; jelas: string }> = {
  diterima: { label: "Diterima", jelas: "Laporan sudah masuk dan bisa dilihat perangkat desa." },
  diproses: { label: "Sedang dicek", jelas: "Perangkat desa sedang memeriksa laporan ini." },
  ditanggapi: { label: "Sudah dijawab", jelas: "Perangkat desa sudah memberi jawaban." },
  selesai: { label: "Selesai", jelas: "Masalah dinyatakan selesai." },
};

export const KATEGORI_LAPORAN: Record<KategoriLaporan, { label: string; jelas: string }> = {
  pertanyaan: { label: "Bertanya", jelas: "Saya ingin tahu sesuatu tentang dana atau kegiatan desa." },
  kejanggalan: { label: "Ada yang janggal", jelas: "Angka atau kegiatan terlihat tidak masuk akal." },
  kualitas: { label: "Hasil kurang baik", jelas: "Bangunan cepat rusak atau tidak sesuai papan proyek." },
  usulan: { label: "Usulan", jelas: "Saya punya saran untuk kegiatan desa." },
};

export const PENILAIAN: Record<Penilaian, { label: string; jelas: string }> = {
  sesuai: { label: "Sesuai", jelas: "Bangunan/kegiatan ada dan sesuai keterangan." },
  belum_sesuai: { label: "Belum sesuai", jelas: "Ada, tapi berbeda dari keterangan (ukuran, mutu, kemajuan)." },
  tidak_ditemukan: { label: "Tidak ditemukan", jelas: "Saya sudah ke lokasi tapi tidak menemukannya." },
};

export const JENIS_STANDAR: Record<string, string> = {
  jalan_rabat_beton: "Jalan rabat beton",
  jalan_paving: "Jalan paving",
  drainase: "Saluran drainase",
  talud: "Talud / penahan tanah",
  sumur_bor: "Sumur bor",
  jamban: "Jamban sehat",
  rehab_rumah: "Rehab rumah tidak layak huni",
  gedung: "Bangunan gedung",
};
