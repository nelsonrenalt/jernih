import type { Metadata } from "next";
import { pilihanDesaKegiatan } from "@/lib/data";
import { WizardLapor } from "@/components/laporan/wizard-lapor";
import { ShieldCheck } from "lucide-react";

export const revalidate = 300;
export const metadata: Metadata = { title: "Tanya atau lapor", description: "Kirim pertanyaan atau laporan tentang dana desa, boleh tanpa nama." };

export default async function HalamanLapor({ searchParams }: { searchParams: Promise<{ desa?: string; kegiatan?: string }> }) {
  const [sp, desa] = await Promise.all([searchParams, pilihanDesaKegiatan()]);
  const awalDesa = desa.find((d) => d.slug === sp.desa) ?? null;
  const awalKegiatan = awalDesa?.kegiatan.find((k) => k.id === sp.kegiatan) ?? null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Tanya atau lapor</h1>
      <p className="mt-2 text-lg text-ink-2">Hanya beberapa langkah singkat. Pertanyaan Anda akan dijawab perangkat desa dan bisa dilihat semua warga.</p>
      <p className="mt-4 flex items-start gap-2.5 rounded-md bg-ok-tint px-4 py-3 text-ink">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
        <span>Anda boleh mengirim <strong>tanpa nama</strong>. Nomor HP atau kontak yang Anda isi tidak pernah ditampilkan ke publik.</span>
      </p>
      <WizardLapor desa={desa} awalDesaId={awalDesa?.id ?? null} awalKegiatanId={awalKegiatan?.id ?? null} />
    </div>
  );
}
