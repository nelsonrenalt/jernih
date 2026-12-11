import Link from "next/link";
import type { Skor } from "@/lib/skor";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LencanaPredikat } from "@/components/ui/lencana";

export function RincianSkor({ skor }: { skor: Skor }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-6 text-center shadow-card lg:w-64">
        <CincinSkor skor={skor.total} predikat={skor.predikat} ukuran="besar" />
        <LencanaPredikat predikat={skor.predikat} />
        <p className="text-sm text-ink-2">
          75 ke atas: <strong>Jernih</strong>
          <br />
          50–74: <strong>Cukup jernih</strong>
          <br />
          di bawah 50: <strong>Keruh</strong>
        </p>
      </div>
      <div>
        <p className="text-ink-2">
          Skor dihitung otomatis dari empat hal, masing-masing bernilai paling tinggi 25. Tidak ada yang bisa mengubah
          skor secara langsung: skor hanya naik jika desa membuka data, memberi bukti, dan menjawab warga.
        </p>
        <ul className="mt-5 space-y-4">
          {skor.komponen.map((k) => (
            <li key={k.kunci} className="rounded-card border border-line bg-surface p-4 shadow-card">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-bold">{k.nama}</h3>
                <span className="angka text-lg font-bold">
                  {k.nilai}
                  <span className="text-sm font-normal text-ink-3"> / 25</span>
                </span>
              </div>
              <div className="mt-2 flex gap-1" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={`h-2 flex-1 rounded-full ${i < Math.round(k.nilai / 5) ? "bg-hutan" : "bg-surface-2"}`} />
                ))}
              </div>
              <p className="mt-2 text-sm text-ink-2">{k.jelas}</p>
              <p className="mt-1 text-sm font-semibold text-ink">{k.catatan}</p>
            </li>
          ))}
        </ul>
        <Link href="/tentang#skor" className="mt-4 inline-block font-semibold text-water hover:underline">
          Cara lengkap menghitung skor dan bendera merah →
        </Link>
      </div>
    </div>
  );
}
