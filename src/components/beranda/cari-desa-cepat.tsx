"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { tombol } from "@/components/ui/tombol";

type Opsi = { slug: string; nama: string; kecamatan: string };

/** Kolom pencarian desa dengan saran langsung (pola combobox ARIA). */
export function CariDesaCepat({ desa }: { desa: Opsi[] }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const hasil = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return desa.slice(0, 6);
    return desa.filter((d) => d.nama.toLowerCase().includes(t) || d.kecamatan.toLowerCase().includes(t)).slice(0, 6);
  }, [q, desa]);

  function pilih(o: Opsi) {
    setBuka(false);
    router.push(`/desa/${o.slug}`);
  }

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (hasil[sorot] && buka) return pilih(hasil[sorot]);
    if (hasil.length === 1) return pilih(hasil[0]);
    router.push(`/desa${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  }

  return (
    <form onSubmit={kirim} role="search" className="relative">
      <label htmlFor={`${id}-q`} className="mb-2 block font-semibold text-ink">
        Cari nama desa atau kecamatan
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            ref={input}
            data-pintasan-cari
            aria-keyshortcuts="/"
            id={`${id}-q`}
            type="text"
            autoComplete="off"
            placeholder="Contoh: Sukamaju"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setBuka(true);
              setSorot(0);
            }}
            onFocus={() => setBuka(true)}
            onBlur={() => setTimeout(() => setBuka(false), 150)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setBuka(true);
                setSorot((s) => Math.min(hasil.length - 1, s + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSorot((s) => Math.max(0, s - 1));
              } else if (e.key === "Escape") setBuka(false);
            }}
            role="combobox"
            aria-expanded={buka && hasil.length > 0}
            aria-controls={`${id}-daftar`}
            aria-activedescendant={buka && hasil[sorot] ? `${id}-o-${sorot}` : undefined}
            className="h-14 w-full rounded-full border border-line-strong bg-surface pl-11 pr-3 text-lg text-ink shadow-card placeholder:text-ink-3 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20"
          />
        </div>
        <button type="submit" className={tombol("utama", "lg", "h-14")}>
          Cari
        </button>
      </div>
      {buka && hasil.length > 0 && (
        <ul
          id={`${id}-daftar`}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-card border border-line bg-surface py-1 shadow-pop"
        >
          {hasil.map((o, i) => (
            <li
              key={o.slug}
              id={`${id}-o-${i}`}
              role="option"
              aria-selected={i === sorot}
              onMouseDown={(e) => {
                e.preventDefault();
                pilih(o);
              }}
              onMouseEnter={() => setSorot(i)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-3 ${i === sorot ? "bg-water-tint" : ""}`}
            >
              <MapPin className="size-4 text-contour-ink" aria-hidden />
              <span className="font-semibold">Desa {o.nama}</span>
              <span className="text-sm text-ink-2">Kec. {o.kecamatan}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
