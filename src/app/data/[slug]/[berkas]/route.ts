import { detailDesa } from "@/lib/data";
import { BIDANG, STATUS_KEGIATAN } from "@/lib/istilah";

/**
 * Data terbuka per desa: /data/<slug>/anggaran.csv, kegiatan.csv, atau semua.json.
 * Hanya kolom publik; tidak ada data pelapor.
 */
export const revalidate = 300;

// cegah formula injection saat CSV dibuka di Excel/Sheets
function sel(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  // angka (termasuk lintang negatif) dibiarkan apa adanya; hanya teks yang dijaga
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csv = (kepala: string[], baris: unknown[][]) => "﻿" + [kepala, ...baris].map((b) => b.map(sel).join(",")).join("\r\n");

export async function GET(_: Request, { params }: { params: Promise<{ slug: string; berkas: string }> }) {
  const { slug, berkas } = await params;
  const d = await detailDesa(slug);
  if (!d) return new Response("Desa tidak ditemukan", { status: 404 });
  const { desa } = d.ringkas;

  const anggaran = d.anggaran.map((a) => ({
    tahun: a.tahun, jenis: a.jenis, kategori: a.kategori, uraian: a.uraian, anggaran: a.anggaran, realisasi: a.realisasi,
  }));
  const kegiatan = d.kegiatan.map((k) => ({
    nama: k.nama, bidang: BIDANG[k.bidang]?.nama ?? k.bidang, lokasi: k.lokasi, status: STATUS_KEGIATAN[k.status],
    anggaran: k.anggaran, dana_cair: k.dana_cair, progres_persen: k.progres, volume: k.volume, satuan: k.satuan,
    sumber_dana: k.sumber_dana, pelaksana: k.pelaksana, target_selesai: k.target_selesai, lat: k.lat, lng: k.lng,
    bendera_merah: k.bendera.map((b) => b.judul).join("; "), tautan: `/kegiatan/${k.id}`,
  }));

  const umum = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" };
  const nama = `jernih-${desa.slug}`;
  if (berkas === "anggaran.csv" || berkas === "kegiatan.csv") {
    const isi = berkas === "anggaran.csv" ? anggaran : kegiatan;
    const kepala = Object.keys(isi[0] ?? {});
    return new Response(csv(kepala, isi.map((x) => Object.values(x))), {
      headers: { ...umum, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nama}-${berkas}"` },
    });
  }
  if (berkas === "semua.json") {
    const isi = {
      sumber: "Jernih, data simulasi untuk demonstrasi",
      lisensi: "CC BY 4.0",
      diperbarui: d.ringkas.diperbarui,
      desa: { nama: desa.nama, kecamatan: desa.kecamatan, kabupaten: desa.kabupaten, skor_keterbukaan: d.ringkas.skor.total },
      anggaran,
      kegiatan,
    };
    return Response.json(isi, { headers: { ...umum, "Content-Disposition": `inline; filename="${nama}.json"` } });
  }
  return new Response("Berkas tidak dikenal. Pilih anggaran.csv, kegiatan.csv, atau semua.json.", { status: 404 });
}
