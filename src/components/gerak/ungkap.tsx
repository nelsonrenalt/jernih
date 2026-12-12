"use client";

import { useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from "react";
import { gsap, useGSAP, bolehGerak } from "./gsap";

type Props<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  /** jeda antar anak (detik); total dibatasi agar daftar panjang tidak lambat */
  jeda?: number;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

/**
 * Anak-anak langsung muncul berurutan saat daftar masuk layar: naik sedikit
 * dari kabur ke tajam, seperti peta yang mulai fokus. Isi tetap terlihat bila
 * skrip gagal atau gerak dikurangi, karena keadaan awalnya hanya diatur skrip.
 */
export function Ungkap<T extends ElementType = "div">({ as, children, jeda = 0.07, className = "", ...rest }: Props<T> & { className?: string }) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !bolehGerak()) return;
      const anak = Array.from(el.children);
      gsap.from(anak, {
        y: 28,
        autoAlpha: 0,
        filter: "blur(6px)",
        duration: 0.8,
        ease: "expo.out",
        stagger: { amount: Math.min(0.45, jeda * anak.length) },
        clearProps: "filter,transform",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={`ungkap ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
