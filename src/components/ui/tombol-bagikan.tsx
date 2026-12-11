"use client";

import { useState } from "react";
import { Share2, Check, Printer } from "lucide-react";
import { tombol } from "@/components/ui/tombol";

/**
 * Bagikan halaman: memakai menu bagikan bawaan HP bila ada (WhatsApp, dll),
 * dan WhatsApp langsung di komputer. Tautan juga bisa disalin.
 */
export function TombolBagikan({ judul, teks }: { judul: string; teks: string }) {
  const [tersalin, setTersalin] = useState(false);

  async function bagikan() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: judul, text: teks, url });
        return;
      } catch {
        return; // dibatalkan pengguna
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${teks}\n${url}`)}`, "_blank", "noopener,noreferrer");
    try {
      await navigator.clipboard.writeText(url);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2500);
    } catch {}
  }

  return (
    <button type="button" onClick={bagikan} className={tombol("kedua", "sm", "h-10")}>
      {tersalin ? <Check className="size-4" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      {tersalin ? "Tautan disalin" : "Bagikan"}
    </button>
  );
}

/** Cetak atau simpan sebagai PDF: untuk BPD, rapat desa, atau papan pengumuman. */
export function TombolCetak() {
  return (
    <button type="button" onClick={() => window.print()} className={tombol("hantu", "sm", "h-10 cetak-sembunyi max-sm:hidden")}>
      <Printer className="size-4" aria-hidden /> Cetak / PDF
    </button>
  );
}
