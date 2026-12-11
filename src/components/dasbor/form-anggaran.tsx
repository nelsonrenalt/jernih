"use client";

import { useActionState, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { simpanRealisasi } from "@/lib/aksi/perangkat";
import { BIDANG, SUMBER } from "@/lib/istilah";
import { persen, rupiah } from "@/lib/format";
import type { Anggaran } from "@/lib/types";
import { tombol } from "@/components/ui/tombol";

function formatRibuan(s: string) {
  const n = s.replace(/[^\d]/g, "");
  return n ? Number(n).toLocaleString("id-ID") : "";
}

export function FormAnggaran({ anggaran }: { anggaran: Anggaran[] }) {
  const [hasil, aksi, sedang] = useActionState(simpanRealisasi, null);
  const [nilai, setNilai] = useState<Record<string, string>>(() => Object.fromEntries(anggaran.map((a) => [a.id, a.realisasi.toLocaleString("id-ID")])));

  const kelompok: { judul: string; baris: Anggaran[] }[] = [
    { judul: "Uang masuk (Pendapatan)", baris: anggaran.filter((a) => a.jenis === "pendapatan") },
    ...[1, 2, 3, 4, 5].map((b) => ({ judul: `Belanja bidang ${BIDANG[b].singkat}`, baris: anggaran.filter((a) => a.jenis === "belanja" && a.kategori === String(b)) })),
  ].filter((k) => k.baris.length);

  return (
    <form action={aksi} className="mt-6 space-y-6">
      {kelompok.map((k) => (
        <section key={k.judul} className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
          <h2 className="border-b border-line bg-paper px-4 py-3 font-bold">{k.judul}</h2>
          <div className="divide-y divide-line">
            {k.baris.map((a) => {
              const angka = Number((nilai[a.id] ?? "").replace(/[^\d]/g, ""));
              const pct = persen(angka, a.anggaran);
              const lebih = angka > a.anggaran * 1.1;
              return (
                <div key={a.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[1fr_190px_200px] sm:items-center">
                  <div>
                    <p className="font-semibold">{a.jenis === "pendapatan" ? SUMBER[a.kategori]?.nama ?? a.uraian : a.uraian}</p>
                    <p className="angka text-sm text-ink-3">Rencana {rupiah(a.anggaran)}</p>
                  </div>
                  <label htmlFor={`r_${a.id}`} className="sr-only">Sudah dipakai untuk {a.uraian}</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3">Rp</span>
                    <input
                      id={`r_${a.id}`}
                      name={`r_${a.id}`}
                      inputMode="numeric"
                      value={nilai[a.id] ?? ""}
                      onChange={(e) => setNilai((v) => ({ ...v, [a.id]: formatRibuan(e.target.value) }))}
                      aria-invalid={lebih}
                      className="angka h-11 w-full rounded-md border border-line-strong pl-10 pr-3 text-right focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><div className={`h-full rounded-full ${lebih ? "bg-flag" : "bg-seri-1"}`} style={{ width: `${Math.min(100, pct)}%` }} /></div>
                    <span className={`angka w-12 text-right text-sm font-semibold ${lebih ? "text-flag" : ""}`}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface/95 p-3 shadow-pop backdrop-blur">
        <button type="submit" disabled={sedang} className={tombol("utama", "md")}>
          {sedang ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />} Simpan dan umumkan
        </button>
        {hasil && <p role="status" className={`font-semibold ${hasil.ok ? "text-ok" : "text-flag"}`}>{hasil.pesan}</p>}
      </div>
    </form>
  );
}
