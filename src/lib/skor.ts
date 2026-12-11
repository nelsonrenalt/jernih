import { hariSejak, persen } from "./format";
import type { Anggaran, KabarKegiatan, Kegiatan, Laporan, Verifikasi } from "./types";

/**
 * Mesin "Bendera Merah" dan Skor Keterbukaan.
 * Semua aturan sengaja sederhana dan dapat dijelaskan: setiap sinyal
 * menyebut aturan yang memicunya. Sinyal bukan tuduhan, melainkan ajakan
 * untuk meminta penjelasan.
 */

export type JenisBendera =
  | "cair_mendahului"
  | "harga_di_atas_acuan"
  | "tanpa_kabar"
  | "disanggah_warga"
  | "lewat_tenggat"
  | "foto_berulang";

export type Bendera = {
  jenis: JenisBendera;
  judul: string;
  alasan: string;
  aturan: string;
  tingkat: "perhatian" | "waspada";
};

export const ATURAN_BENDERA: Record<JenisBendera, { judul: string; aturan: string }> = {
  foto_berulang: {
    judul: "Foto bukti dipakai ulang",
    aturan: "Sidik visual foto kabar kegiatan hampir sama dengan foto di kegiatan lain (selisih 6 dari 64 titik atau kurang).",
  },
  cair_mendahului: {
    judul: "Uang cair lebih cepat dari pekerjaan",
    aturan: "Persentase dana yang sudah cair lebih tinggi 25 poin atau lebih dari persentase kemajuan fisik.",
  },
  harga_di_atas_acuan: {
    judul: "Biaya per satuan di atas wajar",
    aturan: "Biaya per satuan (mis. per meter jalan) 30% atau lebih di atas nilai tengah kegiatan sejenis di desa lain.",
  },
  tanpa_kabar: {
    judul: "Lama tidak ada kabar",
    aturan: "Kegiatan yang sedang dikerjakan tidak diperbarui lebih dari 45 hari.",
  },
  disanggah_warga: {
    judul: "Banyak warga menyatakan tidak sesuai",
    aturan: "Minimal 3 warga memverifikasi dan lebih dari 40% menyatakan belum sesuai atau tidak ditemukan.",
  },
  lewat_tenggat: {
    judul: "Melewati target selesai",
    aturan: "Tanggal target selesai sudah lewat, tetapi kemajuan belum 100%.",
  },
};

export type RingkasVerifikasi = {
  total: number;
  sesuai: number;
  belum_sesuai: number;
  tidak_ditemukan: number;
};

export function ringkasVerifikasi(list: Pick<Verifikasi, "penilaian">[]): RingkasVerifikasi {
  const r = { total: list.length, sesuai: 0, belum_sesuai: 0, tidak_ditemukan: 0 };
  for (const v of list) r[v.penilaian]++;
  return r;
}

/** Nilai tengah biaya per satuan untuk setiap jenis_standar, dari seluruh desa */
export function hitungAcuanHarga(semua: Kegiatan[]): Record<string, number> {
  const kelompok: Record<string, number[]> = {};
  for (const k of semua) {
    if (!k.jenis_standar || !k.volume || k.volume <= 0) continue;
    (kelompok[k.jenis_standar] ??= []).push(k.anggaran / k.volume);
  }
  const hasil: Record<string, number> = {};
  for (const [jenis, nilai] of Object.entries(kelompok)) {
    if (nilai.length < 3) continue;
    const urut = [...nilai].sort((a, b) => a - b);
    const tengah = Math.floor(urut.length / 2);
    hasil[jenis] = urut.length % 2 ? urut[tengah] : (urut[tengah - 1] + urut[tengah]) / 2;
  }
  return hasil;
}

export function benderaKegiatan(
  k: Kegiatan,
  opsi: {
    acuan: Record<string, number>;
    verifikasi: RingkasVerifikasi;
    kabarTerakhir?: string | null;
    sekarang?: Date;
    fotoKembar?: { kegiatan: string; desa: string }[];
  },
): Bendera[] {
  const sekarang = opsi.sekarang ?? new Date();
  const hasil: Bendera[] = [];
  const pctCair = persen(k.dana_cair, k.anggaran);

  if (k.status !== "rencana" && pctCair - k.progres >= 25) {
    hasil.push({
      jenis: "cair_mendahului",
      ...ATURAN_BENDERA.cair_mendahului,
      alasan: `Dana sudah cair ${pctCair}%, tetapi pekerjaan baru ${k.progres}%.`,
      tingkat: pctCair - k.progres >= 40 ? "waspada" : "perhatian",
    });
  }

  if (k.jenis_standar && k.volume && opsi.acuan[k.jenis_standar]) {
    const perSatuan = k.anggaran / k.volume;
    const acuan = opsi.acuan[k.jenis_standar];
    const selisih = Math.round((perSatuan / acuan - 1) * 100);
    if (selisih >= 30) {
      hasil.push({
        jenis: "harga_di_atas_acuan",
        ...ATURAN_BENDERA.harga_di_atas_acuan,
        alasan: `Biaya ${formatSatuan(perSatuan)} per ${k.satuan}, ${selisih}% di atas nilai tengah ${formatSatuan(acuan)} per ${k.satuan}.`,
        tingkat: selisih >= 60 ? "waspada" : "perhatian",
      });
    }
  }

  if (k.status === "berjalan") {
    const acuanTanggal = opsi.kabarTerakhir ?? k.updated_at;
    const hari = hariSejak(acuanTanggal, sekarang);
    if (hari > 45) {
      hasil.push({
        jenis: "tanpa_kabar",
        ...ATURAN_BENDERA.tanpa_kabar,
        alasan: `Kabar terakhir ${hari} hari lalu.`,
        tingkat: hari > 90 ? "waspada" : "perhatian",
      });
    }
  }

  const v = opsi.verifikasi;
  if (v.total >= 3) {
    const tidak = v.belum_sesuai + v.tidak_ditemukan;
    const pct = persen(tidak, v.total);
    if (pct > 40) {
      hasil.push({
        jenis: "disanggah_warga",
        ...ATURAN_BENDERA.disanggah_warga,
        alasan: `${tidak} dari ${v.total} warga menyatakan belum sesuai atau tidak ditemukan.`,
        tingkat: v.tidak_ditemukan >= 2 ? "waspada" : "perhatian",
      });
    }
  }

  if (k.target_selesai && k.progres < 100 && hariSejak(k.target_selesai, sekarang) > 0) {
    hasil.push({
      jenis: "lewat_tenggat",
      ...ATURAN_BENDERA.lewat_tenggat,
      alasan: `Target selesai sudah lewat ${hariSejak(k.target_selesai, sekarang)} hari, kemajuan ${k.progres}%.`,
      tingkat: "perhatian",
    });
  }

  if (opsi.fotoKembar?.length) {
    const x = opsi.fotoKembar[0];
    hasil.push({
      jenis: "foto_berulang",
      ...ATURAN_BENDERA.foto_berulang,
      alasan: `Foto kabar kegiatan ini hampir sama dengan foto "${x.kegiatan}" (Desa ${x.desa})${opsi.fotoKembar.length > 1 ? ` dan ${opsi.fotoKembar.length - 1} foto lain` : ""}.`,
      tingkat: "waspada",
    });
  }

  return hasil;
}

function formatSatuan(n: number): string {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

// ---------------------------------------------------------------------------
// Skor Keterbukaan (0-100), empat komponen @25
// ---------------------------------------------------------------------------

export type KomponenSkor = {
  kunci: "terbuka" | "bukti" | "tanggap" | "warga";
  nama: string;
  jelas: string;
  nilai: number; // 0-25
  catatan: string;
};

export type Skor = {
  total: number;
  komponen: KomponenSkor[];
  predikat: "Jernih" | "Cukup jernih" | "Keruh";
};

export function hitungSkor(input: {
  anggaran: Pick<Anggaran, "updated_at" | "realisasi">[];
  kegiatan: Kegiatan[];
  kabar: Pick<KabarKegiatan, "kegiatan_id" | "tanggal" | "foto">[];
  laporan: Pick<Laporan, "created_at" | "ditanggapi_at" | "status">[];
  verifikasi: Pick<Verifikasi, "penilaian">[];
  sekarang?: Date;
}): Skor {
  const sekarang = input.sekarang ?? new Date();

  // 1. Keterbukaan anggaran: APBDes ada + realisasi diperbarui baru-baru ini
  let terbuka = 0;
  let catatanTerbuka = "APBDes belum dipublikasikan.";
  if (input.anggaran.length > 0) {
    const terbaru = input.anggaran.reduce(
      (a, b) => (new Date(b.updated_at) > new Date(a) ? b.updated_at : a),
      input.anggaran[0].updated_at,
    );
    const hari = hariSejak(terbaru, sekarang);
    const adaRealisasi = input.anggaran.some((a) => a.realisasi > 0);
    terbuka = 10 + (adaRealisasi ? 5 : 0) + (hari <= 30 ? 10 : hari <= 60 ? 6 : hari <= 90 ? 3 : 0);
    catatanTerbuka = `APBDes terbit; realisasi diperbarui ${hari <= 0 ? "hari ini" : `${hari} hari lalu`}.`;
  }

  // 2. Bukti fisik: kegiatan aktif/selesai yang punya foto kabar dalam 45 hari
  const aktif = input.kegiatan.filter((k) => k.status !== "rencana");
  const berbukti = aktif.filter((k) =>
    input.kabar.some(
      (c) => c.kegiatan_id === k.id && c.foto && (k.status === "selesai" || hariSejak(c.tanggal, sekarang) <= 45),
    ),
  );
  const bukti = aktif.length ? Math.round((berbukti.length / aktif.length) * 25) : 12;
  const catatanBukti = aktif.length
    ? `${berbukti.length} dari ${aktif.length} kegiatan punya foto terbaru.`
    : "Belum ada kegiatan berjalan.";

  // 3. Daya tanggap: laporan dijawab, dan cepat
  const lap = input.laporan;
  let tanggap = 20;
  let catatanTanggap = "Belum ada laporan warga.";
  if (lap.length) {
    const dijawab = lap.filter((l) => l.ditanggapi_at);
    const cepat = dijawab.filter(
      (l) => (new Date(l.ditanggapi_at!).getTime() - new Date(l.created_at).getTime()) / 86_400_000 <= 7,
    );
    tanggap = Math.round((dijawab.length / lap.length) * 15 + (cepat.length / lap.length) * 10);
    catatanTanggap = `${dijawab.length} dari ${lap.length} laporan dijawab, ${cepat.length} dalam 7 hari.`;
  }

  // 4. Kesesuaian menurut warga
  const v = ringkasVerifikasi(input.verifikasi);
  let warga = 15;
  let catatanWarga = "Belum ada verifikasi warga.";
  if (v.total) {
    warga = Math.round(((v.sesuai + v.belum_sesuai * 0.4) / v.total) * 25);
    catatanWarga = `${v.sesuai} dari ${v.total} verifikasi menyatakan sesuai.`;
  }

  const komponen: KomponenSkor[] = [
    { kunci: "terbuka", nama: "Anggaran terbuka", jelas: "APBDes dipublikasikan dan realisasinya rutin diperbarui.", nilai: terbuka, catatan: catatanTerbuka },
    { kunci: "bukti", nama: "Bukti di lapangan", jelas: "Setiap kegiatan punya foto perkembangan terbaru.", nilai: bukti, catatan: catatanBukti },
    { kunci: "tanggap", nama: "Cepat menjawab", jelas: "Pertanyaan dan laporan warga dijawab, idealnya dalam 7 hari.", nilai: tanggap, catatan: catatanTanggap },
    { kunci: "warga", nama: "Dibenarkan warga", jelas: "Warga yang mengecek ke lokasi menyatakan kegiatan sesuai.", nilai: warga, catatan: catatanWarga },
  ];
  const total = Math.max(0, Math.min(100, komponen.reduce((s, k) => s + k.nilai, 0)));
  return { total, komponen, predikat: total >= 75 ? "Jernih" : total >= 50 ? "Cukup jernih" : "Keruh" };
}
