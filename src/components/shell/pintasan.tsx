"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// tekan "/" buat langsung ke kotak cari desa
export function Pintasan() {
  const router = useRouter();
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      const kotak = document.querySelector<HTMLInputElement>("[data-pintasan-cari]");
      if (kotak) kotak.focus();
      else router.push("/desa?fokus=1");
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [router]);
  return null;
}
