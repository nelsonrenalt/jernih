"use client";

import { tombol } from "@/components/ui/tombol";

export default function Galat({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Ada gangguan sebentar</h1>
      <p className="mt-2 text-ink-2">Data belum berhasil dimuat. Periksa sinyal internet Anda, lalu coba lagi.</p>
      <button type="button" onClick={reset} className={tombol("utama", "md", "mt-6")}>Coba lagi</button>
    </div>
  );
}
