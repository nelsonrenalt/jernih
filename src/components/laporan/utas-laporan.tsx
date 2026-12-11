import Link from "next/link";
import { CornerDownRight, UserRound, ShieldCheck } from "lucide-react";
import type { Laporan, Tanggapan } from "@/lib/types";
import { KATEGORI_LAPORAN } from "@/lib/istilah";
import { hariSejak, relatif, tanggal } from "@/lib/format";
import { LencanaStatusLaporan } from "@/components/ui/lencana";

type Props = {
  laporan: Laporan & { tanggapan: Tanggapan[]; kegiatanNama?: string | null };
  tampilkanKegiatan?: boolean;
};

/** Satu pertanyaan/laporan warga beserta jawaban perangkat desa. */
export function UtasLaporan({ laporan: l, tampilkanKegiatan = true }: Props) {
  const lama = l.ditanggapi_at
    ? Math.max(0, Math.round((new Date(l.ditanggapi_at).getTime() - new Date(l.created_at).getTime()) / 86_400_000))
    : null;
  const menunggu = !l.ditanggapi_at ? Math.max(0, hariSejak(l.created_at)) : 0;

  return (
    <article className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <LencanaStatusLaporan status={l.status} />
        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[0.8rem] font-semibold text-ink-2">{KATEGORI_LAPORAN[l.kategori].label}</span>
        <span className="text-sm text-ink-3">
          {l.kode} · {relatif(l.created_at)}
        </span>
      </div>
      <h3 className="mt-2.5 text-lg font-bold leading-snug">{l.judul}</h3>
      <p className="mt-1 text-ink-2">{l.isi}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
        <span className="inline-flex items-center gap-1.5">
          {l.anonim ? <ShieldCheck className="size-4" aria-hidden /> : <UserRound className="size-4" aria-hidden />}
          {l.anonim ? "Warga (tanpa nama)" : l.nama_tampil}
        </span>
        {tampilkanKegiatan && l.kegiatanNama && l.kegiatan_id && (
          <Link href={`/kegiatan/${l.kegiatan_id}`} className="font-semibold text-water hover:underline">
            Tentang: {l.kegiatanNama}
          </Link>
        )}
      </p>

      {l.tanggapan.length > 0 ? (
        <div className="mt-4 space-y-3">
          {l.tanggapan.map((t) => (
            <div key={t.id} className="flex gap-3 rounded-md bg-ok-tint/60 p-3.5">
              <CornerDownRight className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ok">
                  {t.oleh}, {t.jabatan} · menjawab {lama === 0 ? "di hari yang sama" : `dalam ${lama} hari`}
                </p>
                <p className="mt-1 text-ink">{t.isi}</p>
                <p className="mt-1 text-xs text-ink-3">{tanggal(t.created_at, true)}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className={`mt-4 rounded-md px-3.5 py-2.5 text-sm ${menunggu > 7 ? "bg-warn-tint text-warn" : "bg-surface-2 text-ink-2"}`}>
          {menunggu > 7
            ? `Belum dijawab selama ${menunggu} hari. Batas wajar menjawab adalah 7 hari.`
            : `Menunggu jawaban perangkat desa${menunggu ? ` (${menunggu} hari)` : ""}.`}
        </p>
      )}
    </article>
  );
}
