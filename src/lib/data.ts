import "server-only";
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabase/admin";
import { analisisPola, type Pola } from "./anomali";
import { jarakSidik } from "./jarak-sidik";
import { benderaKegiatan, hitungAcuanHarga, hitungSkor, ringkasVerifikasi, type Bendera, type RingkasVerifikasi, type Skor } from "./skor";
import type { Anggaran, Desa, KabarKegiatan, Kegiatan, Laporan, Tanggapan, Verifikasi } from "./types";

export const TAG_DATA = "data-jernih";

const KOLOM_LAPORAN =
  "id,kode,desa_id,kegiatan_id,kategori,judul,isi,foto,anonim,nama_tampil,status,created_at,ditanggapi_at";

type Semua = {
  desa: Desa[];
  anggaran: Anggaran[];
  kegiatan: Kegiatan[];
  kabar: KabarKegiatan[];
  verifikasi: Verifikasi[];
  laporan: Laporan[];
  tanggapan: Tanggapan[];
};

/**
 * Seluruh data publik dalam satu tarikan, di-cache dan dibatalkan
 * setiap kali ada perubahan (revalidateTag). Untuk skala ratusan desa,
 * bagian ini dapat dipindah ke materialized view per kabupaten.
 */
const ambilSemua = unstable_cache(
  async (): Promise<Semua> => {
    const db = supabaseAdmin();
    const [desa, anggaran, kegiatan, kabar, verifikasi, laporan, tanggapan] = await Promise.all([
      db.from("desa").select("*").order("nama"),
      db.from("anggaran").select("*").order("urutan"),
      db.from("kegiatan").select("*").order("anggaran", { ascending: false }),
      db.from("kabar_kegiatan").select("*").order("tanggal", { ascending: false }),
      db.from("verifikasi_publik").select("*").order("created_at", { ascending: false }),
      db.from("laporan").select(KOLOM_LAPORAN).order("created_at", { ascending: false }),
      db.from("tanggapan").select("*").order("created_at"),
    ]);
    const galat = [desa, anggaran, kegiatan, kabar, verifikasi, laporan, tanggapan].find((r) => r.error);
    if (galat?.error) throw new Error(galat.error.message);
    return {
      desa: (desa.data ?? []) as Desa[],
      anggaran: (anggaran.data ?? []).map((a) => ({ ...a, anggaran: Number(a.anggaran), realisasi: Number(a.realisasi) })) as Anggaran[],
      kegiatan: (kegiatan.data ?? []).map((k) => ({ ...k, anggaran: Number(k.anggaran), dana_cair: Number(k.dana_cair), volume: k.volume === null ? null : Number(k.volume) })) as Kegiatan[],
      kabar: (kabar.data ?? []).map((c) => ({ ...c, dana_cair: Number(c.dana_cair) })) as KabarKegiatan[],
      verifikasi: (verifikasi.data ?? []) as Verifikasi[],
      laporan: (laporan.data ?? []) as Laporan[],
      tanggapan: (tanggapan.data ?? []) as Tanggapan[],
    };
  },
  ["semua-data-publik"],
  { tags: [TAG_DATA], revalidate: 300 },
);

export type KegiatanLengkap = Kegiatan & {
  bendera: Bendera[];
  verifikasi: RingkasVerifikasi;
  kabarTerakhir: string | null;
  fotoTerakhir: string | null;
  pola: Pola | null;
};

export type RingkasDesa = {
  desa: Desa;
  skor: Skor;
  pendapatan: { anggaran: number; realisasi: number };
  belanja: { anggaran: number; realisasi: number };
  jumlahKegiatan: number;
  jumlahBendera: number;
  laporanTerbuka: number;
  diperbarui: string;
};

function lengkapiKegiatan(s: Semua, daftar: Kegiatan[], sekarang: Date): KegiatanLengkap[] {
  const acuan = hitungAcuanHarga(s.kegiatan);
  const pola = analisisPola(s, acuan, sekarang);
  const bersidik = s.kabar.filter((c) => c.sidik_foto);
  return daftar.map((k) => {
    const fotoKembar = bersidik
      .filter((c) => c.kegiatan_id === k.id)
      .flatMap((c) => bersidik.filter((o) => o.kegiatan_id !== k.id && jarakSidik(c.sidik_foto!, o.sidik_foto!) <= 6))
      .map((o) => {
        const lain = s.kegiatan.find((x) => x.id === o.kegiatan_id);
        return { kegiatan: lain?.nama ?? "kegiatan lain", desa: s.desa.find((d) => d.id === lain?.desa_id)?.nama ?? "" };
      })
      .filter((x, i, a) => a.findIndex((y) => y.kegiatan === x.kegiatan) === i);
    const kabar = s.kabar.filter((c) => c.kegiatan_id === k.id);
    const verif = ringkasVerifikasi(s.verifikasi.filter((v) => v.kegiatan_id === k.id));
    const kabarTerakhir = kabar[0]?.tanggal ?? null;
    return {
      ...k,
      verifikasi: verif,
      kabarTerakhir,
      fotoTerakhir: kabar.find((c) => c.foto)?.foto ?? k.foto_sampul,
      bendera: benderaKegiatan(k, { acuan, verifikasi: verif, kabarTerakhir, sekarang, fotoKembar }),
      pola: pola.get(k.id) ?? null,
    };
  });
}

function ringkasDesa(s: Semua, desa: Desa, sekarang: Date): RingkasDesa {
  const anggaran = s.anggaran.filter((a) => a.desa_id === desa.id);
  const kegiatan = s.kegiatan.filter((k) => k.desa_id === desa.id);
  const idKeg = new Set(kegiatan.map((k) => k.id));
  const laporan = s.laporan.filter((l) => l.desa_id === desa.id);
  const skor = hitungSkor({
    anggaran,
    kegiatan,
    kabar: s.kabar.filter((c) => idKeg.has(c.kegiatan_id)),
    laporan,
    verifikasi: s.verifikasi.filter((v) => idKeg.has(v.kegiatan_id)),
    sekarang,
  });
  const jumlah = (jenis: string) =>
    anggaran
      .filter((a) => a.jenis === jenis)
      .reduce((t, a) => ({ anggaran: t.anggaran + a.anggaran, realisasi: t.realisasi + a.realisasi }), { anggaran: 0, realisasi: 0 });
  const lengkap = lengkapiKegiatan(s, kegiatan, sekarang);
  const diperbarui = [desa.updated_at, ...anggaran.map((a) => a.updated_at), ...kegiatan.map((k) => k.updated_at)].sort().at(-1)!;
  return {
    desa,
    skor,
    pendapatan: jumlah("pendapatan"),
    belanja: jumlah("belanja"),
    jumlahKegiatan: kegiatan.length,
    jumlahBendera: lengkap.filter((k) => k.bendera.length > 0).length, // jumlah kegiatan, bukan jumlah bendera
    laporanTerbuka: laporan.filter((l) => l.status === "diterima" || l.status === "diproses").length,
    diperbarui,
  };
}

export async function daftarDesa(): Promise<RingkasDesa[]> {
  const s = await ambilSemua();
  const sekarang = new Date();
  return s.desa.map((d) => ringkasDesa(s, d, sekarang));
}

export async function ringkasNasional() {
  const daftar = await daftarDesa();
  return {
    desa: daftar.length,
    dana: daftar.reduce((n, d) => n + d.pendapatan.anggaran, 0),
    bendera: daftar.reduce((n, d) => n + d.jumlahBendera, 0),
  };
}

export async function detailDesa(slug: string) {
  const s = await ambilSemua();
  const desa = s.desa.find((d) => d.slug === slug);
  if (!desa) return null;
  const sekarang = new Date();
  const kegiatan = lengkapiKegiatan(s, s.kegiatan.filter((k) => k.desa_id === desa.id), sekarang);
  const laporan = s.laporan.filter((l) => l.desa_id === desa.id);
  return {
    ringkas: ringkasDesa(s, desa, sekarang),
    anggaran: s.anggaran.filter((a) => a.desa_id === desa.id),
    kegiatan,
    laporan: laporan.map((l) => ({
      ...l,
      tanggapan: s.tanggapan.filter((t) => t.laporan_id === l.id),
      kegiatanNama: s.kegiatan.find((k) => k.id === l.kegiatan_id)?.nama ?? null,
    })),
  };
}

export async function detailKegiatan(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const s = await ambilSemua();
  const k = s.kegiatan.find((x) => x.id === id);
  if (!k) return null;
  const desa = s.desa.find((d) => d.id === k.desa_id)!;
  const sekarang = new Date();
  const [lengkap] = lengkapiKegiatan(s, [k], sekarang);
  const acuan = hitungAcuanHarga(s.kegiatan);
  return {
    kegiatan: lengkap,
    desa,
    acuanHarga: k.jenis_standar ? acuan[k.jenis_standar] ?? null : null,
    kabar: s.kabar.filter((c) => c.kegiatan_id === id),
    verifikasi: s.verifikasi.filter((v) => v.kegiatan_id === id),
    laporan: s.laporan
      .filter((l) => l.kegiatan_id === id)
      .map((l) => ({ ...l, tanggapan: s.tanggapan.filter((t) => t.laporan_id === l.id) })),
  };
}

export async function cariLaporan(kode: string) {
  const bersih = kode.trim().toUpperCase();
  if (!/^JRN-[A-Z0-9]{4,8}$/.test(bersih)) return null;
  const s = await ambilSemua();
  const l = s.laporan.find((x) => x.kode === bersih);
  if (!l) {
    // Laporan yang baru saja dikirim mungkin belum masuk cache
    const db = supabaseAdmin();
    const { data } = await db.from("laporan").select(KOLOM_LAPORAN).eq("kode", bersih).maybeSingle();
    if (!data) return null;
    const desa = s.desa.find((d) => d.id === data.desa_id) ?? null;
    return { laporan: data as Laporan, tanggapan: [] as Tanggapan[], desa, kegiatanNama: null as string | null };
  }
  return {
    laporan: l,
    tanggapan: s.tanggapan.filter((t) => t.laporan_id === l.id),
    desa: s.desa.find((d) => d.id === l.desa_id) ?? null,
    kegiatanNama: s.kegiatan.find((k) => k.id === l.kegiatan_id)?.nama ?? null,
  };
}

export async function pilihanDesaKegiatan() {
  const s = await ambilSemua();
  return s.desa.map((d) => ({
    slug: d.slug,
    id: d.id,
    nama: d.nama,
    kecamatan: d.kecamatan,
    kegiatan: s.kegiatan.filter((k) => k.desa_id === d.id).map((k) => ({ id: k.id, nama: k.nama })),
  }));
}

/** Data untuk dasbor perangkat desa: dibaca langsung tanpa cache */
export async function dataDasbor(desaId: string) {
  const db = supabaseAdmin();
  const [desa, anggaran, kegiatan, laporan, tanggapan] = await Promise.all([
    db.from("desa").select("*").eq("id", desaId).single(),
    db.from("anggaran").select("*").eq("desa_id", desaId).order("urutan"),
    db.from("kegiatan").select("*").eq("desa_id", desaId).order("updated_at", { ascending: false }),
    db.from("laporan").select(KOLOM_LAPORAN).eq("desa_id", desaId).order("created_at", { ascending: false }),
    db.from("tanggapan").select("*").order("created_at"),
  ]);
  if (desa.error) throw new Error(desa.error.message);
  const s = await ambilSemua();
  const sekarang = new Date();
  const kegList = (kegiatan.data ?? []).map((k) => ({ ...k, anggaran: Number(k.anggaran), dana_cair: Number(k.dana_cair), volume: k.volume === null ? null : Number(k.volume) })) as Kegiatan[];
  const lapList = (laporan.data ?? []) as Laporan[];
  const idLap = new Set(lapList.map((l) => l.id));
  return {
    desa: desa.data as Desa,
    anggaran: (anggaran.data ?? []).map((a) => ({ ...a, anggaran: Number(a.anggaran), realisasi: Number(a.realisasi) })) as Anggaran[],
    kegiatan: lengkapiKegiatan({ ...s, kegiatan: s.kegiatan }, kegList, sekarang),
    laporan: lapList.map((l) => ({
      ...l,
      tanggapan: ((tanggapan.data ?? []) as Tanggapan[]).filter((t) => t.laporan_id === l.id && idLap.has(l.id)),
    })),
    ringkas: ringkasDesa(s, desa.data as Desa, sekarang),
  };
}
