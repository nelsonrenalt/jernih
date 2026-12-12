import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SearchCheck } from "lucide-react";
import { tombol } from "@/components/ui/tombol";
import { DaftarLaporanSaya } from "@/components/laporan/daftar-laporan-saya";

export const metadata: Metadata = { title: "Lacak laporan" };

async function cari(form: FormData) {
  "use server";
  const kode = String(form.get("kode") ?? "").trim().toUpperCase().replace(/\s+/g, "");
  const rapi = kode.startsWith("JRN-") ? kode : kode.startsWith("JRN") ? `JRN-${kode.slice(3)}` : `JRN-${kode}`;
  redirect(`/lacak/${encodeURIComponent(rapi)}`);
}

export default function HalamanLacak() {
  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <span className="grid size-14 place-items-center rounded-full bg-forest text-sawah"><SearchCheck className="size-7" aria-hidden /></span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Lacak laporan</h1>
      <p className="mt-2 text-lg text-ink-2">Lihat status laporan Anda dan jawaban perangkat desa.</p>
      <DaftarLaporanSaya />
      <form action={cari} className="mt-8">
        <label htmlFor="kode" className="font-semibold">Punya kode laporan?</label>
        <p className="text-sm text-ink-3">Misalnya dari HP lain. Cukup 6 huruf/angkanya, contoh: 7K2Q9A. Huruf besar atau kecil sama saja.</p>
        <div className="mt-2 flex gap-2">
          <input
            id="kode"
            name="kode"
            required
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder="JRN-"
            className="h-14 flex-1 rounded-md border border-line-strong bg-surface px-4 font-mono text-xl uppercase tracking-wider focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20"
          />
          <button type="submit" className={tombol("utama", "lg", "h-14")}>Lacak</button>
        </div>
      </form>
      <p className="mt-6 text-sm text-ink-3">Lupa kode? Pertanyaan Anda tetap bisa dilihat di halaman desa, pada bagian &ldquo;Pertanyaan Warga&rdquo;.</p>
    </div>
  );
}
