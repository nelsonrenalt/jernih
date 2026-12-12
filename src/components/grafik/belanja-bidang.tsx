import { BIDANG } from "@/lib/istilah";
import { persen, rupiah } from "@/lib/format";
import type { Anggaran } from "@/lib/types";
import { Rp } from "@/components/ui/rp";

/**
 * Belanja per bidang: batang anggaran (latar) dengan realisasi di dalamnya,
 * satu skala untuk semua bidang agar besarnya bisa dibandingkan.
 */
export function BelanjaBidang({ belanja }: { belanja: Anggaran[] }) {
  const perBidang = [1, 2, 3, 4, 5]
    .map((b) => {
      const pos = belanja.filter((a) => a.kategori === String(b));
      return {
        bidang: b,
        anggaran: pos.reduce((n, a) => n + a.anggaran, 0),
        realisasi: pos.reduce((n, a) => n + a.realisasi, 0),
        pos,
      };
    })
    .filter((b) => b.anggaran > 0);
  const maks = Math.max(...perBidang.map((b) => b.anggaran));
  const total = perBidang.reduce((n, b) => n + b.anggaran, 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded-sm bg-surface-3" aria-hidden /> Rencana (anggaran)</span>
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded-sm bg-seri-1" aria-hidden /> Sudah dipakai (realisasi)</span>
      </div>
      <ul className="space-y-5">
        {perBidang.map((b) => {
          const info = BIDANG[b.bidang];
          return (
            <li key={b.bidang}>
              <details className="group">
                <summary className="cursor-pointer list-none rounded-md [&::-webkit-details-marker]:hidden">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold">
                      {info.singkat}
                      <span className="ml-2 text-sm font-normal text-ink-3">{persen(b.anggaran, total)}% dari belanja</span>
                    </span>
                    <span className="angka text-sm text-ink-2">
                      <strong className="text-ink"><Rp nilai={b.realisasi} /></strong> dari <Rp nilai={b.anggaran} />
                    </span>
                  </div>
                  <div className="relative mt-2 h-4 rounded bg-surface-3" style={{ width: `${(b.anggaran / maks) * 100}%` }}>
                    <div className="absolute inset-y-0 left-0 rounded bg-seri-1" style={{ width: `${persen(b.realisasi, b.anggaran)}%` }} />
                  </div>
                  <p className="mt-1.5 text-sm text-ink-3">
                    Contoh: {info.contoh}. <span className="font-semibold text-water group-open:hidden">Lihat rincian</span>
                    <span className="hidden font-semibold text-water group-open:inline">Tutup rincian</span>
                  </p>
                </summary>
                <table className="mt-3 w-full text-sm">
                  <caption className="sr-only">Rincian bidang {info.nama}</caption>
                  <thead>
                    <tr className="border-b border-line text-left text-ink-3">
                      <th scope="col" className="py-2 pr-3 font-semibold">Uraian</th>
                      <th scope="col" className="py-2 pr-3 text-right font-semibold">Rencana</th>
                      <th scope="col" className="py-2 text-right font-semibold">Dipakai</th>
                    </tr>
                  </thead>
                  <tbody>
                    {b.pos.map((p) => (
                      <tr key={p.id} className="border-b border-line/70 last:border-0">
                        <td className="py-2 pr-3">{p.uraian}</td>
                        <td className="angka py-2 pr-3 text-right">{rupiah(p.anggaran)}</td>
                        <td className="angka py-2 text-right">{rupiah(p.realisasi)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
