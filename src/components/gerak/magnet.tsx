"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, bolehGerak, adaKursor } from "./gsap";

/**
 * Tombol ajakan utama sedikit "tertarik" ke kursor (paling jauh 6 px), lalu
 * kembali pelan. Hanya di desktop. Bungkus luar tidak bergerak, jadi area
 * kliknya tetap stabil (tidak lari dari kursor).
 */
export function Magnet({ children, className = "", kuat = 0.22 }: { children: ReactNode; className?: string; kuat?: number }) {
  const luar = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = luar.current;
      const isi = el?.firstElementChild as HTMLElement | null;
      if (!el || !isi || !contextSafe) return;
      const kx = gsap.quickTo(isi, "x", { duration: 0.5, ease: "power3.out" });
      const ky = gsap.quickTo(isi, "y", { duration: 0.5, ease: "power3.out" });
      const batas = (v: number) => Math.max(-6, Math.min(6, v));

      const gerak = contextSafe((e: PointerEvent) => {
        if (!adaKursor() || !bolehGerak()) return;
        const r = el.getBoundingClientRect();
        kx(batas((e.clientX - (r.left + r.width / 2)) * kuat));
        ky(batas((e.clientY - (r.top + r.height / 2)) * kuat));
      });
      const lepas = contextSafe(() => {
        kx(0);
        ky(0);
      });
      el.addEventListener("pointermove", gerak);
      el.addEventListener("pointerleave", lepas);
      return () => {
        el.removeEventListener("pointermove", gerak);
        el.removeEventListener("pointerleave", lepas);
      };
    },
    { scope: luar },
  );

  return (
    <span ref={luar} className={`inline-block ${className}`}>
      {children}
    </span>
  );
}
