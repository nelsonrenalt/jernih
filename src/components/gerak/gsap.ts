"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// false kalau user minta animasi dikurangi (setting HP atau menu Aksesibilitas)
export function bolehGerak() {
  if (typeof window === "undefined") return false;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.gerak !== "kurang";
}

// mouse / trackpad
export function adaKursor() {
  return typeof window !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;
}

// sama dengan --ease-out di css
export const LANDAI = "expo.out";

export { gsap, ScrollTrigger, useGSAP };
