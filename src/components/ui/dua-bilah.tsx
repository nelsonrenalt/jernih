import { persen } from "@/lib/format";
import { Rp } from "@/components/ui/rp";

type Props = {
  anggaran: number;
  danaCair: number;
  progres: number;
  ringkas?: boolean;
};

/**
 * Inti pengecekan warga: uang yang sudah keluar dibandingkan dengan
 * pekerjaan yang sudah jadi, ditaruh berdampingan dengan skala yang sama.
 */
export function DuaBilah({ anggaran, danaCair, progres, ringkas = false }: Props) {
  const pctUang = persen(danaCair, anggaran);
  const timpang = pctUang - progres >= 25;
  return (
    <div className="space-y-2.5">
      <Bilah
        label="Uang sudah keluar"
        nilai={pctUang}
        keterangan={ringkas ? `${pctUang}%` : <>{pctUang}% · <Rp nilai={danaCair} /> dari <Rp nilai={anggaran} /></>}
        warna="var(--contour)"
      />
      <Bilah label="Pekerjaan sudah jadi" nilai={progres} keterangan={`${progres}%`} warna={timpang ? "var(--flag)" : "var(--ok)"} />
      {timpang && !ringkas && (
        <p className="text-sm text-flag">
          Uang keluar {pctUang - progres} poin lebih cepat daripada pekerjaan.
        </p>
      )}
    </div>
  );
}

function Bilah({ label, nilai, keterangan, warna }: { label: string; nilai: number; keterangan: React.ReactNode; warna: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink-2">{label}</span>
        <span className="angka font-semibold text-ink">{keterangan}</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label={label}
        aria-valuenow={nilai}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(100, nilai)}%`, background: warna }} />
      </div>
    </div>
  );
}
