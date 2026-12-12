import type { Metadata } from "next";
import Link from "next/link";
import { Check, SearchX } from "lucide-react";
import { cariLaporan } from "@/lib/data";
import { STATUS_LAPORAN } from "@/lib/istilah";
import { tanggal } from "@/lib/format";
import { UtasLaporan } from "@/components/laporan/utas-laporan";
import { tombol } from "@/components/ui/tombol";
import type { StatusLaporan } from "@/lib/types";
import { IngatLaporan } from "@/components/laporan/daftar-laporan-saya";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Status laporan", robots: { index: false } };

const URUTAN: StatusLaporan[] = ["diterima", "diproses", "ditanggapi", "selesai"];

export default async function HalamanStatus({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const hasil = await cariLaporan(decodeURIComponent(kode));

  if (!hasil) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <SearchX className="mx-auto size-12 text-ink-3" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">Kode tidak ditemukan</h1>
        <p className="mt-2 text-ink-2">Periksa kembali kode Anda. Kode berbentuk JRN- diikuti 6 huruf/angka, misalnya JRN-7K2Q9A.</p>
        <Link href="/lacak" className={tombol("utama", "md", "mt-6")}>Coba kode lain</Link>
      </div>
    );
  }

  const { laporan, tanggapan, desa, kegiatanNama } = hasil;
  const posisi = URUTAN.indexOf(laporan.status);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <IngatLaporan kode={laporan.kode} judul={laporan.judul} desa={desa?.nama} waktu={laporan.created_at} />
      <p className="label-peta text-contour-ink">Laporan {laporan.kode}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{STATUS_LAPORAN[laporan.status].label}</h1>
      <p className="mt-1 text-lg text-ink-2">{STATUS_LAPORAN[laporan.status].jelas}</p>

      <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Tahapan laporan">
        {URUTAN.map((s, i) => {
          const lewat = i <= posisi;
          return (
            <li key={s} className="flex flex-col items-center text-center" aria-current={i === posisi ? "step" : undefined}>
              <div className="flex w-full items-center">
                <span className={`h-0.5 flex-1 ${i === 0 ? "invisible" : lewat ? "bg-hutan" : "bg-line"}`} />
                <span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 ${lewat ? "border-hutan bg-hutan text-on-hutan" : "border-line-strong bg-surface text-ink-3"}`}>
                  {lewat ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <span className="text-sm font-bold">{i + 1}</span>}
                </span>
                <span className={`h-0.5 flex-1 ${i === URUTAN.length - 1 ? "invisible" : i < posisi ? "bg-hutan" : "bg-line"}`} />
              </div>
              <span className={`mt-2 text-sm font-semibold ${lewat ? "text-ink" : "text-ink-3"}`}>{STATUS_LAPORAN[s].label}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8">
        <UtasLaporan laporan={{ ...laporan, tanggapan, kegiatanNama }} />
      </div>
      <p className="mt-4 text-sm text-ink-3">Dikirim {tanggal(laporan.created_at, true)}{desa ? ` untuk Desa ${desa.nama}` : ""}.</p>
      {desa && (
        <Link href={`/desa/${desa.slug}#pertanyaan`} className={tombol("kedua", "md", "mt-6")}>Lihat pertanyaan lain di Desa {desa.nama}</Link>
      )}
    </div>
  );
}
