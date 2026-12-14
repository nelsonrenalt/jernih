"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageDown } from "lucide-react";
import { useHemat } from "./tampilan";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  // foto di dalam link: tampilkan keterangan aja (button di dalam link nggak valid)
  dalamTautan?: boolean;
};

// kalau hemat kuota aktif, foto baru dimuat setelah diketuk
export function Foto({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 50vw", priority, dalamTautan }: Props) {
  const hemat = useHemat();
  const [izin, setIzin] = useState(false);

  if (hemat && !izin && dalamTautan) {
    return (
      <div className={`grid place-items-center gap-1 bg-surface-2 p-3 text-center text-sm text-ink-2 ${className}`}>
        <ImageDown className="size-5" aria-hidden />
        <span>Foto disembunyikan (hemat kuota)</span>
      </div>
    );
  }
  if (hemat && !izin) {
    return (
      <button
        type="button"
        onClick={() => setIzin(true)}
        className={`grid place-items-center gap-1 bg-surface-2 p-3 text-center text-sm font-semibold text-hutan transition-colors hover:bg-sawah-tint ${className}`}
      >
        <span className="grid place-items-center gap-1">
          <ImageDown className="size-5" aria-hidden />
          Tampilkan foto
        </span>
        <span className="sr-only">: {alt}</span>
      </button>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" priority={priority} />
    </div>
  );
}
