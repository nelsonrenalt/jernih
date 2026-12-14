"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, bolehGerak } from "./gsap";

/**
 * Smooth scroll (Lenis) + sinkron ke ScrollTrigger.
 * Mati sendiri kalau animasi dimatikan. Di HP tetap scroll bawaan.
 */
export function GulirHalus() {
  useEffect(() => {
    let lenis: Lenis | null = null;
    const jalan = (t: number) => lenis?.raf(t * 1000);

    const pasang = () => {
      if (lenis || !bolehGerak()) return;
      lenis = new Lenis({
        duration: 1.05,
        anchors: { offset: -80 },
        // allowNestedScroll sengaja nggak dipakai, bikin scroll tersendat.
        // area yang punya scroll sendiri kasih data-lenis-prevent aja
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(jalan);
      gsap.ticker.lagSmoothing(0);
    };
    const lepas = () => {
      if (!lenis) return;
      gsap.ticker.remove(jalan);
      lenis.destroy();
      lenis = null;
    };
    const periksa = () => (bolehGerak() ? pasang() : lepas());

    periksa();
    const mo = new MutationObserver(periksa);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-gerak"] });
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", periksa);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", periksa);
      lepas();
    };
  }, []);

  return null;
}
