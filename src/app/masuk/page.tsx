import type { Metadata } from "next";
import { FormMasuk } from "@/components/dasbor/form-masuk";
import { TandaJernih } from "@/components/logo";
import { LatarKontur } from "@/components/ui/latar-kontur";

export const metadata: Metadata = { title: "Masuk perangkat desa", robots: { index: false } };

export default function HalamanMasuk() {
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
        <FormMasuk />
      </div>
    </div>
  );
}
