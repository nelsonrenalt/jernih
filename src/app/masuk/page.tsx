import type { Metadata } from "next";
import { FormMasuk } from "@/components/dasbor/form-masuk";
import { TandaJernih } from "@/components/logo";
import Link from "next/link";
import { ArrowRight, LogOut, UserRound } from "lucide-react";
import { LatarKontur } from "@/components/ui/latar-kontur";
import { tombol } from "@/components/ui/tombol";
import { perangkatSaatIni } from "@/lib/sesi";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { keluarGantiAkun } from "@/lib/aksi/perangkat";

export const metadata: Metadata = { title: "Masuk perangkat desa", robots: { index: false } };

export default async function HalamanMasuk() {
  const perangkat = await perangkatSaatIni();
  const desa = perangkat
    ? ((await supabaseAdmin().from("desa").select("nama").eq("id", perangkat.desa_id).maybeSingle()).data as { nama: string } | null)
    : null;

  return (
    <div className="relative overflow-hidden">
      <LatarKontur />
      <div className="relative mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_420px] md:items-center md:py-20">
        <div>
          <TandaJernih className="size-12 text-hutan" title="" />
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Masuk untuk perangkat desa</h1>
          <p className="mt-3 max-w-md text-lg text-ink-2">
            Umumkan realisasi anggaran, unggah foto perkembangan kegiatan, dan jawab pertanyaan warga dari satu tempat.
          </p>
          <ul className="mt-6 space-y-2 text-ink-2">
            <li>• Warga tidak perlu akun untuk melihat data atau bertanya.</li>
            <li>• Setiap perubahan tercatat dengan nama dan jabatan Anda.</li>
          </ul>
        </div>
        {perangkat ? (
          // Sesi masih aktif: jelaskan, jangan langsung dialihkan ke dasbor
          <div className="rounded-card border border-line bg-surface p-6 shadow-pop">
            <span className="grid size-12 place-items-center rounded-full bg-sawah-tint text-hutan">
              <UserRound className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-xl font-bold">Anda masih masuk</h2>
            <p className="mt-1 text-ink-2">
              Sebagai <strong className="text-ink">{perangkat.nama}</strong>,{" "}
              {/* "Sekretaris Desa" + "Sukamaju" -> "Sekretaris Desa Sukamaju" */}
              {desa ? (/desa$/i.test(perangkat.jabatan) ? `${perangkat.jabatan} ${desa.nama}` : `${perangkat.jabatan} Desa ${desa.nama}`) : perangkat.jabatan}.
            </p>
            <div className="mt-5 grid gap-2">
              <Link href="/dasbor" className={tombol("utama", "md", "w-full")}>
                Lanjut ke dasbor <ArrowRight className="size-4" aria-hidden />
              </Link>
              <form action={keluarGantiAkun}>
                <button type="submit" className={tombol("kedua", "md", "w-full")}>
                  <LogOut className="size-4" aria-hidden /> Keluar dan masuk dengan akun lain
                </button>
              </form>
            </div>
            <p className="mt-4 text-sm text-ink-3">Memakai HP atau komputer bersama? Jangan lupa keluar setelah selesai.</p>
          </div>
        ) : (
          <FormMasuk />
        )}
      </div>
    </div>
  );
}
