"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MapPinned } from "lucide-react";
import { useHemat } from "@/components/ui/tampilan";
import { tombol } from "@/components/ui/tombol";
import type { TitikPeta } from "./peta-dalam";

export type { TitikPeta };

const PetaDalam = dynamic(() => import("./peta-dalam"), {
  ssr: false,
  loading: () => <div className="kerangka size-full min-h-[inherit]" aria-label="Memuat peta" />,
});

type Props = { titik: TitikPeta[]; tinggi?: number; zoom?: number; className?: string; label: string };

export function Peta({ titik, tinggi = 420, zoom, className = "", label }: Props) {
  // "Hemat kuota": ubin peta (puluhan gambar) baru diunduh setelah warga mengetuk
  const hemat = useHemat();
  const [izin, setIzin] = useState(false);
  const tunda = hemat && !izin;
  return (
    <section aria-label={label} className={`overflow-hidden rounded-card border border-line bg-surface-2 ${className}`} style={{ minHeight: tunda ? 160 : tinggi }}>
      {tunda ? (
        <div className="grid h-40 place-items-center p-4 text-center">
          <div>
            <MapPinned className="mx-auto size-6 text-contour-ink" aria-hidden />
            <p className="mt-2 text-sm text-ink-2">Peta disembunyikan karena Hemat kuota aktif.</p>
            <button type="button" onClick={() => setIzin(true)} className={tombol("kedua", "sm", "mt-3")}>
              Tampilkan peta
            </button>
          </div>
        </div>
      ) : (
        <PetaDalam titik={titik} tinggi={tinggi} zoom={zoom} />
      )}
    </section>
  );
}

export function LegendaPeta() {
  const item = [
    { warna: "var(--water)", label: "Sedang dikerjakan / direncanakan" },
    { warna: "var(--ok)", label: "Selesai" },
    { warna: "var(--flag)", label: "Perlu perhatian" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2">
      {item.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          <svg width="14" height="16" viewBox="0 0 30 32" aria-hidden>
            <path d="M15 2.5a10 10 0 0 0-10 10c0 7.2 10 17.5 10 17.5s10-10.3 10-17.5a10 10 0 0 0-10-10Z" fill={i.warna} />
            <circle cx="15" cy="12.5" r="3.6" fill="#fff" />
          </svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}
