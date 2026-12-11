"use client";

import dynamic from "next/dynamic";
import type { TitikPeta } from "./peta-dalam";

export type { TitikPeta };

const PetaDalam = dynamic(() => import("./peta-dalam"), {
  ssr: false,
  loading: () => <div className="kerangka size-full min-h-[inherit]" aria-label="Memuat peta" />,
});

type Props = { titik: TitikPeta[]; tinggi?: number; zoom?: number; className?: string; label: string };

export function Peta({ titik, tinggi = 420, zoom, className = "", label }: Props) {
  return (
    <section aria-label={label} className={`overflow-hidden rounded-card border border-line bg-surface-2 ${className}`} style={{ minHeight: tinggi }}>
      <PetaDalam titik={titik} tinggi={tinggi} zoom={zoom} />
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
