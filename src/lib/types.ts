export type Desa = {
  id: string;
  slug: string;
  nama: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kepala_desa: string;
  penduduk: number;
  luas_km2: number;
  lat: number;
  lng: number;
  tahun: number;
  apbdes_terbit: string | null;
  updated_at: string;
};

export type JenisAnggaran = "pendapatan" | "belanja" | "pembiayaan";

export type Anggaran = {
  id: string;
  desa_id: string;
  tahun: number;
  jenis: JenisAnggaran;
  kategori: string;
  uraian: string;
  anggaran: number;
  realisasi: number;
  urutan: number;
  updated_at: string;
};

export type StatusKegiatan = "rencana" | "berjalan" | "selesai";

export type Kegiatan = {
  id: string;
  desa_id: string;
  bidang: number;
  nama: string;
  deskripsi: string;
  lokasi: string;
  lat: number | null;
  lng: number | null;
  volume: number | null;
  satuan: string | null;
  jenis_standar: string | null;
  anggaran: number;
  dana_cair: number;
  progres: number;
  sumber_dana: string;
  pelaksana: string;
  mulai: string | null;
  target_selesai: string | null;
  status: StatusKegiatan;
  foto_sampul: string | null;
  updated_at: string;
};

export type KabarKegiatan = {
  id: string;
  kegiatan_id: string;
  tanggal: string;
  progres: number;
  dana_cair: number;
  catatan: string;
  foto: string | null;
  sidik_foto?: string | null;
  oleh: string;
  created_at: string;
};

export type Penilaian = "sesuai" | "belum_sesuai" | "tidak_ditemukan";

export type Verifikasi = {
  id: string;
  kegiatan_id: string;
  penilaian: Penilaian;
  catatan: string;
  foto: string | null;
  created_at: string;
  di_lokasi?: boolean;
};

export type KategoriLaporan = "pertanyaan" | "kejanggalan" | "kualitas" | "usulan";
export type StatusLaporan = "diterima" | "diproses" | "ditanggapi" | "selesai";

export type Laporan = {
  id: string;
  kode: string;
  desa_id: string;
  kegiatan_id: string | null;
  kategori: KategoriLaporan;
  judul: string;
  isi: string;
  foto: string | null;
  anonim: boolean;
  nama_tampil: string | null;
  status: StatusLaporan;
  created_at: string;
  ditanggapi_at: string | null;
};

export type Tanggapan = {
  id: string;
  laporan_id: string;
  isi: string;
  oleh: string;
  jabatan: string;
  created_at: string;
};

export type Perangkat = {
  id: string;
  desa_id: string;
  nama: string;
  jabatan: string;
};
