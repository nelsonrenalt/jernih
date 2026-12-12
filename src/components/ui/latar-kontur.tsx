"use client";

import { useEffect, useRef } from "react";

/**
 * Latar garis kontur yang hidup, dibuat setenang mungkin agar tidak memicu pusing:
 * - Arus pelan: lapisan kontur bergeser sangat lambat (puluhan detik per siklus).
 * - Ikut kursor: lapisan dekat bergeser paling jauh 14 px, lapisan jauh 5 px,
 *   diperhalus dan berhenti saat kursor diam. Ada sorot lembut di bawah kursor.
 * - Titik triangulasi berdenyut pelan, seperti penanda survei di peta.
 * - Semua gerak berhenti saat latar keluar layar atau tab disembunyikan.
 * - Ikut kursor mati di layar sentuh; semua gerak mati bila "Matikan animasi"
 *   dipilih atau HP meminta gerak dikurangi (prefers-reduced-motion).
 */
export function LatarKontur({ titik = false }: { titik?: boolean }) {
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
        <div className="arus kontur text-contour/14" />
      </div>
      <div className="lapis" style={{ ["--d" as string]: "14px" }}>
        <div className="arus arus-balik kontur-pita text-contour/24" />
      </div>
      <div className="sorot" />
      {titik && (
        <div className="lapis max-md:hidden" style={{ ["--d" as string]: "20px" }}>
          {[
            ["3%", "78%", "0s"],
            ["50%", "7%", "1.6s"],
            ["97%", "46%", "3.1s"],
            ["64%", "93%", "4.4s"],
          ].map(([l, t, d]) => (
            <span key={l + t} className="titik-survei" style={{ left: l, top: t, animationDelay: d }}>
              <svg viewBox="0 0 12 12" className="size-3">
                <path d="M6 1.2 11 10.4H1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <circle cx="6" cy="7.4" r="1.1" fill="currentColor" />
              </svg>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
