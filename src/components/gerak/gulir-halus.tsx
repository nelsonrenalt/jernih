"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, bolehGerak } from "./gsap";

/**
 * Gulir halus (Lenis) untuk seluruh situs, disinkronkan dengan ScrollTrigger.
 * - Mati otomatis bila gerak dikurangi (HP atau panel Tampilan), dan menyala
 *   lagi saat pilihan itu dicabut, tanpa memuat ulang halaman.
 * - Area yang bisa digulir sendiri (panel Tampilan) tidak diambil alih karena
 *   memakai data-lenis-prevent. Peta tidak memakai roda untuk zoom,
 *   jadi menggulir di atas peta tetap menggulir halaman.
 * - Di layar sentuh, gulir bawaan HP tetap dipakai (syncTouch mati), jadi
 *   rasanya tetap alami dan hemat baterai.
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
        // allowNestedScroll sengaja tidak dipakai: opsi itu memeriksa gaya setiap
        // elemen di bawah kursor pada tiap putaran roda dan membuat gulir tersendat.
        // Area yang bisa digulir sendiri cukup diberi data-lenis-prevent.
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
