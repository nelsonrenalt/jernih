"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Gerak hanya boleh berjalan bila warga tidak meminta gerak dikurangi,
 * baik lewat pengaturan HP (prefers-reduced-motion) maupun lewat panel
 * Tampilan ("Matikan animasi" -> html[data-gerak="kurang"]).
 */
export function bolehGerak() {
  if (typeof window === "undefined") return false;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.gerak !== "kurang";
}

/** Penunjuk halus (mouse/trackpad): efek ikut kursor hanya untuk perangkat ini. */
export function adaKursor() {
  return typeof window !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/** Kurva keluar eksponensial yang sama dengan --ease-out di CSS. */
export const LANDAI = "expo.out";

export { gsap, ScrollTrigger, SplitText, useGSAP };
