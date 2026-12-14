"use client";

import { useRef, type ReactNode } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, bolehGerak } from "./gsap";

// daftar di sini aja biar halaman lain nggak ikut download SplitText
gsap.registerPlugin(SplitText);

// judul muncul per baris. kalau JS gagal, css tetap munculin (lihat .siap-gerak)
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
