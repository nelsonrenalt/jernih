import { SUMBER } from "@/lib/istilah";
import { persen, rupiah } from "@/lib/format";
import type { Anggaran } from "@/lib/types";
import { Rp } from "@/components/ui/rp";

const WARNA_SUMBER: Record<string, string> = {
  dd: "var(--seri-1)",
  add: "var(--seri-2)",
  bhp: "var(--seri-3)",
  pades: "var(--seri-4)",
  bankeu: "var(--seri-5)",
};

/** Batang tersegmen: komposisi sumber uang masuk, dengan legenda bernilai dan tooltip. */
export function SumberDana({ pendapatan }: { pendapatan: Anggaran[] }) {
  const total = pendapatan.reduce((n, p) => n + p.anggaran, 0);
  const urut = [...pendapatan].sort((a, b) => b.anggaran - a.anggaran);
  return (
    <figure>
      <div className="flex h-11 w-full gap-[2px] overflow-visible" role="img" aria-label={`Komposisi uang masuk total ${rupiah(total)}`}>
        {urut.map((p) => {
          const pct = (p.anggaran / total) * 100;
          return (
            <div key={p.id} className="group relative h-full first:rounded-l-md last:rounded-r-md" style={{ width: `${pct}%`, background: WARNA_SUMBER[p.kategori] ?? "var(--ink-3)" }}>
              {pct > 9 && (
                <span className="absolute inset-0 hidden items-center justify-center text-sm font-bold text-white sm:flex angka">{Math.round(pct)}%</span>
              )}
              <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-max max-w-56 -translate-x-1/2 rounded-md bg-ink px-3 py-2 text-sm text-paper shadow-pop group-hover:block">
                <strong className="block">{SUMBER[p.kategori]?.nama ?? p.uraian}</strong>
                <span className="angka">{rupiah(p.anggaran)} · {Math.round(pct)}%</span>
                <span className="block text-paper/80">Sudah diterima {persen(p.realisasi, p.anggaran)}%</span>
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">Sumber uang masuk desa</figcaption>
      <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {urut.map((p) => (
          <li key={p.id} className="flex items-start gap-3">
            <span className="mt-1.5 size-3 shrink-0 rounded-sm" style={{ background: WARNA_SUMBER[p.kategori] }} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{SUMBER[p.kategori]?.nama ?? p.uraian}</span>
                <span className="angka shrink-0 whitespace-nowrap font-semibold"><Rp nilai={p.anggaran} /></span>
              </div>
              <p className="text-sm text-ink-3">
                {SUMBER[p.kategori]?.jelas} · {persen(p.anggaran, total)}%
              </p>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
