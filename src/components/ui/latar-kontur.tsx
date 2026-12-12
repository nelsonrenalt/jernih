"use client";

import { useEffect, useRef } from "react";

/**
 * Latar garis kontur yang bergeser pelan mengikuti kursor, dibuat setenang mungkin:
 * - Diam bila kursor diam: tidak ada gerak otomatis, kedip, putaran, atau zoom.
 * - Lapisan dekat bergeser paling jauh 14 px, lapisan jauh 5 px, diperhalus.
 *   Ada sorot lembut di bawah kursor.
 * - Mati di layar sentuh, saat latar di luar layar, bila "Matikan animasi"
 *   dipilih, atau bila HP meminta gerak dikurangi (prefers-reduced-motion).
 */
export function LatarKontur() {
  const akar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const tenang = () =>
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      document.documentElement.dataset.gerak === "kurang";

    let tx = 0, ty = 0, x = 0, y = 0, sx = 50, sy = 40, tsx = 50, tsy = 40;
    let bingkai = 0;
    let terlihat = true;

    const langkah = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      sx += (tsx - sx) * 0.08;
      sy += (tsy - sy) * 0.08;
      el.style.setProperty("--gx", x.toFixed(3));
      el.style.setProperty("--gy", y.toFixed(3));
      el.style.setProperty("--sx", `${sx.toFixed(2)}%`);
      el.style.setProperty("--sy", `${sy.toFixed(2)}%`);
      const diam = Math.abs(tx - x) < 0.002 && Math.abs(ty - y) < 0.002 && Math.abs(tsx - sx) < 0.05 && Math.abs(tsy - sy) < 0.05;
      bingkai = diam ? 0 : requestAnimationFrame(langkah);
    };

    const gerak = (e: PointerEvent) => {
      if (!terlihat || tenang()) return;
      const r = el.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; // -1 .. 1
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tsx = ((e.clientX - r.left) / r.width) * 100;
      tsy = ((e.clientY - r.top) / r.height) * 100;
      el.dataset.sorot = "";
      if (!bingkai) bingkai = requestAnimationFrame(langkah);
    };
    const keluar = () => {
      tx = 0;
      ty = 0;
      delete el.dataset.sorot;
      if (!bingkai) bingkai = requestAnimationFrame(langkah);
    };

    // hentikan arus & denyut saat tidak terlihat (hemat baterai)
    const io = new IntersectionObserver(([e]) => {
      terlihat = e.isIntersecting;
      el.toggleAttribute("data-diam", !terlihat);
    });
    io.observe(el);

    window.addEventListener("pointermove", gerak, { passive: true });
    document.addEventListener("pointerleave", keluar);
    el.parentElement?.addEventListener("pointerleave", keluar);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", gerak);
      document.removeEventListener("pointerleave", keluar);
      el.parentElement?.removeEventListener("pointerleave", keluar);
      cancelAnimationFrame(bingkai);
    };
  }, []);

  return (
    <div ref={akar} className="latar-kontur pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="lapis" style={{ ["--d" as string]: "5px" }}>
        <div className="kontur absolute inset-0 text-contour/14" />
      </div>
      <div className="lapis" style={{ ["--d" as string]: "14px" }}>
        <div className="kontur-pita absolute inset-0 text-contour/24" />
      </div>
      <div className="sorot" />
    </div>
  );
}
