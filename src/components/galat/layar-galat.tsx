import type { ReactNode } from "react";
import { TandaJernih } from "@/components/logo";

/**
 * Kerangka halaman gangguan yang sama untuk 404, galat halaman, dan galat total:
 * satu ikon, judul dengan bahasa sehari-hari, penjelasan singkat apa yang terjadi,
 * dan apa yang bisa dilakukan sekarang. Tanpa istilah teknis.
 */
export function LayarGalat({
  label,
  judul,
  children,
  aksi,
  catatan,
}: {
  label: string;
  judul: string;
  children: ReactNode;
  aksi: ReactNode;
  catatan?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <div className="kontur absolute inset-0 text-contour/20" aria-hidden />
      <div className="relative mx-auto max-w-lg px-4 py-20 text-center sm:py-28">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-surface shadow-card ring-1 ring-line">
          <TandaJernih className="size-11 text-hutan" title="" />
        </span>
        <p className="label-peta mt-6 text-contour-ink">{label}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{judul}</h1>
        <div className="mt-3 text-lg text-ink-2">{children}</div>
        <div className="mt-7 flex flex-wrap justify-center gap-2">{aksi}</div>
        {catatan && <div className="mt-6 text-sm text-ink-3">{catatan}</div>}
      </div>
    </div>
  );
}
