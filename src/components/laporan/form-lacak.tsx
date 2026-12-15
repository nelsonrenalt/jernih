"use client";

import { useState } from "react";
import { tombol } from "@/components/ui/tombol";
import { cekKodeLaporan } from "@/lib/validasi";

export function FormLacak({ cari }: { cari: (form: FormData) => Promise<void> }) {
  const [kode, setKode] = useState("");
  const [galat, setGalat] = useState<string | null>(null);

  return (
    <form
      action={cari}
      noValidate
      className="mt-8"
      onSubmit={(e) => {
        const g = cekKodeLaporan(kode);
        setGalat(g);
        if (g) { e.preventDefault(); document.getElementById("kode")?.focus(); }
      }}
    >
      <label htmlFor="kode" className="font-semibold">Punya kode laporan?</label>
      <p className="text-sm text-ink-3">Misalnya dari HP lain. Cukup 6 huruf/angkanya, contoh: 7K2Q9A. Huruf besar atau kecil sama saja.</p>
      <div className="mt-2 flex gap-2">
        <input
          id="kode"
          name="kode"
          required
          value={kode}
          onChange={(e) => { setKode(e.target.value); if (galat) setGalat(cekKodeLaporan(e.target.value)); }}
          maxLength={12}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="JRN-"
          aria-invalid={!!galat}
          aria-describedby="galat-kode"
          className="h-14 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-4 font-mono text-xl uppercase tracking-wider focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag"
        />
        <button type="submit" className={tombol("utama", "lg", "h-14")}>Lacak</button>
      </div>
      {galat && <p id="galat-kode" role="alert" className="mt-1.5 text-sm font-semibold text-flag">{galat}</p>}
    </form>
  );
}
