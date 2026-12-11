import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { Pola } from "@/lib/anomali";
import { Kartu } from "@/components/ui/kartu";

const TEKS: Record<Pola["tingkat"], { judul: string; jelas: string; warna: string }> = {
  tinggi: { judul: "Pola sangat tidak biasa", jelas: "Dibanding kegiatan lain, pola angka kegiatan ini paling menyimpang. Layak dicek lebih dulu.", warna: "var(--flag)" },
  sedang: { judul: "Pola agak tidak biasa", jelas: "Ada bagian yang berbeda dari kebanyakan kegiatan. Perhatikan penjelasan di bawah.", warna: "var(--warn)" },
  rendah: { judul: "Pola wajar", jelas: "Angka kegiatan ini mirip dengan kebanyakan kegiatan lain.", warna: "var(--ok)" },
};

/** Kartu hasil analisis pola machine learning (Isolation Forest). */
export function AnalisisPola({ pola, adaBendera = false }: { pola: Pola; adaBendera?: boolean }) {
  const t = TEKS[pola.tingkat];
  if (adaBendera && pola.tingkat !== "rendah") {
    // alasannya sudah dijelaskan bendera merah di atas: cukup konfirmasi skornya
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card border border-line bg-surface px-4 py-3 text-sm text-ink-2">
        <Sparkles className="size-4" style={{ color: t.warna }} aria-hidden />
        <span>
          Analisis pola (machine learning) juga menilai kegiatan ini <strong className="text-ink">{t.judul.toLowerCase()}</strong>:{" "}
          <span className="angka font-bold" style={{ color: t.warna }}>{pola.skor}/100</span>.
        </span>
        <Link href="/tentang#pola" className="font-semibold text-water underline">Cara kerjanya</Link>
      </p>
    );
  }
  if (pola.tingkat === "rendah") {
    // pola wajar tidak perlu menyita perhatian: cukup satu baris
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card border border-line bg-surface px-4 py-3 text-sm text-ink-2">
        <Sparkles className="size-4 text-ok" aria-hidden />
        <span>
          Analisis pola: <strong className="text-ink">wajar</strong>, angkanya mirip kebanyakan kegiatan lain.
        </span>
        <Link href="/tentang#pola" className="font-semibold text-water underline">Cara kerjanya</Link>
      </p>
    );
  }
  return (
    <Kartu className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-peta flex items-center gap-1.5 text-contour-ink">
            <Sparkles className="size-3.5" aria-hidden /> Analisis pola · machine learning
          </p>
          <h2 className="mt-1 text-xl font-bold">{t.judul}</h2>
        </div>
        <p className="angka shrink-0 text-right">
          <span className="text-3xl font-bold" style={{ color: t.warna }}>{pola.skor}</span>
          <span className="text-sm text-ink-3">/100</span>
        </p>
      </div>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pola.skor}
        aria-label="Skor ketidakbiasaan pola"
      >
        <div className="h-full rounded-full" style={{ width: `${Math.max(3, pola.skor)}%`, background: t.warna }} />
      </div>
      <p className="mt-3 text-ink-2">{t.jelas}</p>
      {pola.menonjol.length > 0 && (
        <p className="mt-2 text-ink">
          Paling menonjol: <strong>{pola.menonjol.join(" dan ")}</strong>.
        </p>
      )}
      <p className="mt-3 text-sm text-ink-3">
        Dihitung otomatis dengan algoritma Isolation Forest yang membandingkan kegiatan ini dengan semua kegiatan lain. Ini saran untuk
        diperiksa, bukan tuduhan.{" "}
        <Link href="/tentang#pola" className="font-semibold text-water underline">Cara kerjanya</Link>
      </p>
    </Kartu>
  );
}
