"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Pita berjalan berisi fakta singkat, seperti selotip di atas lembar peta.
 * - Bisa dijeda lewat tombol (WCAG 2.2.2: konten bergerak harus bisa dihentikan),
 *   dan berhenti sendiri saat keluar layar agar hemat baterai.
 * - Saat gerak dikurangi, pita diam dan tombol jeda disembunyikan.
 * - Salinan kedua (agar putaran mulus) disembunyikan dari pembaca layar.
 */
export function PitaFakta({ butir }: { butir: string[] }) {
  const akar = useRef<HTMLDivElement>(null);
  const [jeda, setJeda] = useState(false);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-luar", !e.isIntersecting), { rootMargin: "80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const isi = (salinan: boolean) => (
    <ul className="pita-isi" aria-hidden={salinan || undefined}>
      {butir.map((b, i) => (
        <li key={i} className="flex shrink-0 items-center gap-5">
          <span>{b}</span>
          <svg viewBox="0 0 12 12" className="size-3 text-forest" aria-hidden>
            <path d="M6 1.2 11 10.4H1Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="6" cy="7.4" r="1.1" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={akar} className="pita relative z-10 -my-5 -ml-[2%] w-[104%] -rotate-[1.4deg] bg-sawah py-3 text-forest shadow-pop" data-jeda={jeda || undefined}>
      <div className="flex overflow-hidden">
        <div className="pita-jalan flex shrink-0 gap-5 pr-5">
          {isi(false)}
          {isi(true)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setJeda((j) => !j)}
        aria-pressed={jeda}
        className="pita-tombol absolute right-[3%] top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-forest text-sawah shadow-card transition-transform hover:scale-105"
      >
        {jeda ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        <span className="sr-only">{jeda ? "Jalankan pita fakta" : "Jeda pita fakta"}</span>
      </button>
    </div>
  );
}
