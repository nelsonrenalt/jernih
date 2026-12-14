import type { Metadata } from "next";
import { daftarDesa } from "@/lib/data";
import { DaftarDesa } from "@/components/desa/daftar-desa";
import { LabelSimulasi } from "@/components/ui/lencana";

export const revalidate = 300;
export const metadata: Metadata = { title: "Cari desa" };

export default async function HalamanDesa({ searchParams }: { searchParams: Promise<{ q?: string; fokus?: string }> }) {
  const [{ q, fokus }, semua] = await Promise.all([searchParams, daftarDesa()]);
  const data = semua.map((d) => ({
    slug: d.desa.slug,
    nama: d.desa.nama,
    kecamatan: d.desa.kecamatan,
    lat: d.desa.lat,
    lng: d.desa.lng,
    skor: d.skor.total,
    predikat: d.skor.predikat,
    masuk: d.pendapatan.anggaran,
    pakaiPct: d.belanja.anggaran ? Math.round((d.belanja.realisasi / d.belanja.anggaran) * 100) : 0,
    bendera: d.jumlahBendera,
    laporanTerbuka: d.laporanTerbuka,
    diperbarui: d.diperbarui,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Cari desa</h1>
        <LabelSimulasi />
      </div>
      <p className="mt-2 max-w-2xl text-lg text-ink-2">
        Pilih desa untuk melihat uang masuk, kegiatan, dan pertanyaan warga. Skor keterbukaan dihitung otomatis dari
        bukti, bukan dari pengakuan.
      </p>
      <DaftarDesa data={data} awal={q ?? ""} fokusAwal={fokus === "1"} sekarang={new Date().toISOString()} />
    </div>
  );
}
