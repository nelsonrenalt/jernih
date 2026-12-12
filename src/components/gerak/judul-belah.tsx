"use client";

import { useRef, type ReactNode } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, bolehGerak } from "./gsap";

// SplitText hanya dipakai judul beranda, jadi didaftarkan di sini saja agar
// halaman lain tidak ikut mengunduhnya.
gsap.registerPlugin(SplitText);

/**
 * Judul yang muncul per baris dari balik "lipatan peta" (mask per baris).
 * Teks lengkap tetap ada untuk pembaca layar (SplitText aria: "auto").
 * Sebelum skrip jalan judul disembunyikan lewat .siap-gerak; bila skrip
 * gagal, CSS menampilkannya lagi setelah 1,2 detik (tidak pernah hilang).
 */
export function JudulBelah({ children, className = "", tunda = 0 }: { children: ReactNode; className?: string; tunda?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (!bolehGerak()) {
        gsap.set(el, { visibility: "visible" });
        return;
      }
      const belah = SplitText.create(el, {
        type: "lines,words",
        mask: "lines",
        autoSplit: true,
        onSplit(s) {
          gsap.set(el, { visibility: "visible" });
          return gsap.from(s.lines, {
            yPercent: 105,
            rotate: 2.5,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.09,
            delay: tunda,
          });
        },
      });
      return () => belah.revert();
    },
    { scope: ref },
  );

  return (
    <h1 ref={ref} data-belah className={className}>
      {children}
    </h1>
  );
}
