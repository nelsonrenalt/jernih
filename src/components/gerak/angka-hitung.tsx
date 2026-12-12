"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, bolehGerak } from "./gsap";

/**
 * Angka fakta yang menghitung naik sekali saat terlihat, contohnya "Rp609 T" dan "75 ribu+".
 * Awalan dan akhiran tetap. Pembaca layar langsung mendapat nilai akhirnya.
 */
export function AngkaHitung({ nilai, className = "" }: { nilai: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = nilai.match(/^(\D*)(\d+)(.*)$/);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !m || !bolehGerak()) return;
      const akhir = Number(m[2]);
      const o = { n: 0 };
      el.textContent = "0";
      const t = gsap.to(o, {
        n: akhir,
        duration: Math.min(1.6, 0.6 + akhir / 400),
        ease: "expo.out",
        paused: true,
        onUpdate: () => {
          el.textContent = String(Math.round(o.n));
        },
      });
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => t.play() });
    },
    { scope: ref },
  );

  if (!m) return <span className={className}>{nilai}</span>;
  return (
    <span className={className}>
      <span className="sr-only">{nilai}</span>
      <span aria-hidden>
        {m[1]}
        <span ref={ref} className="inline-block min-w-[1ch]">
          {m[2]}
        </span>
        {m[3]}
      </span>
    </span>
  );
}
