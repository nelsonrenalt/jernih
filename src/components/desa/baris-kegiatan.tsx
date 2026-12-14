import Link from "next/link";
import { ArrowRight, Flag, Users } from "lucide-react";
import type { KegiatanLengkap } from "@/lib/data";
import { BIDANG } from "@/lib/istilah";
import { relatif } from "@/lib/format";
import { Foto } from "@/components/ui/foto";
import { LencanaStatusKegiatan } from "@/components/ui/lencana";
import { DuaBilah } from "@/components/ui/dua-bilah";
import { TitikLokasi } from "@/components/ui/titik";
import { Rp } from "@/components/ui/rp";

export function BarisKegiatan({ k, sekarang }: { k: KegiatanLengkap; sekarang?: string }) {
  return (
    <li>
      <Link
        href={`/kegiatan/${k.id}`}
        className="group grid gap-4 rounded-card border border-line bg-surface p-4 shadow-card transition-[border-color,box-shadow] hover:border-water/50 hover:shadow-pop sm:grid-cols-[148px_1fr] sm:p-5"
      >
        {k.fotoTerakhir ? (
          <Foto src={k.fotoTerakhir} alt={`Foto terbaru ${k.nama}`} className="aspect-[4/3] rounded-md sm:aspect-auto sm:h-full sm:min-h-28" sizes="160px" dalamTautan />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-md border border-dashed border-line-strong bg-paper text-center text-sm text-ink-3 sm:aspect-auto sm:h-full">
            <span className="px-2">Belum ada foto</span>
          </div>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <LencanaStatusKegiatan status={k.status} />
            <span className="text-sm text-ink-3">{BIDANG[k.bidang].singkat}</span>
          </div>
          <h3 className="mt-2 flex items-start gap-2 text-lg font-bold leading-snug group-hover:text-water">
            <TitikLokasi warna={k.bendera.length ? "var(--flag)" : k.status === "selesai" ? "var(--ok)" : "var(--water)"} className="mt-1 size-4 shrink-0" />
            {k.nama}
          </h3>
          <p className="mt-0.5 text-sm text-ink-2">
            {k.lokasi} · <Rp nilai={k.anggaran} /> · kabar terakhir {relatif(k.kabarTerakhir ?? k.updated_at, sekarang ? new Date(sekarang) : undefined)}
          </p>
          {k.status !== "rencana" && (
            <div className="mt-3 max-w-lg">
              <DuaBilah anggaran={k.anggaran} danaCair={k.dana_cair} progres={k.progres} ringkas />
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {k.bendera.length > 0 && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-flag">
                <Flag className="size-4" aria-hidden /> {k.bendera.map((b) => b.judul).join(" · ")}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              <Users className="size-4" aria-hidden />
              {k.verifikasi.total ? `${k.verifikasi.sesuai} dari ${k.verifikasi.total} warga: sesuai` : "Belum dicek warga"}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 font-semibold text-water">
              Lihat bukti <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
