import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft } from "lucide-react";
import { detailKegiatan } from "@/lib/data";
import { BIDANG } from "@/lib/istilah";
import { rupiah, tanggal } from "@/lib/format";
import { TandaJernih } from "@/components/logo";
import { TombolCetak } from "@/components/ui/tombol-bagikan";
import { tombol } from "@/components/ui/tombol";

export const metadata: Metadata = { title: "Papan QR kegiatan", robots: { index: false } };

/**
 * Papan QR untuk ditempel di papan proyek fisik. Warga yang lewat memindai
 * kode ini dan langsung sampai ke halaman kegiatan untuk mengecek dan menilai.
 */
export default async function PapanQR({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await detailKegiatan(id);
  if (!d) notFound();
  const { kegiatan: k, desa } = d;
  const situs = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const tautan = `${situs}/kegiatan/${k.id}?dari=papan#cek`;
  const qr = await QRCode.toString(tautan, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: "#0f1f1a", light: "#ffffff" } });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="cetak-sembunyi mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/kegiatan/${k.id}`} className={tombol("hantu", "sm")}>
          <ArrowLeft className="size-4" aria-hidden /> Kembali ke kegiatan
        </Link>
        <TombolCetak />
      </div>
      <p className="cetak-sembunyi mb-4 text-ink-2">
        Cetak lalu tempel di papan proyek. Warga cukup memindai kode dengan kamera HP untuk melihat penggunaan dana dan memberi penilaian.
      </p>

      <article className="papan-qr overflow-hidden rounded-card border-2 border-[#0f1f1a] bg-white text-[#0f1f1a]">
        <header className="flex items-center justify-between gap-4 bg-[#1b4636] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <TandaJernih className="size-8" />
            <span className="text-xl font-bold">Jernih</span>
          </div>
          <span className="text-sm font-bold tracking-[0.14em] uppercase">Papan informasi kegiatan</span>
        </header>
        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_240px] sm:items-center">
          <div>
            <p className="text-sm font-bold tracking-wide text-[#5b6b64] uppercase">Desa {desa.nama} · Bidang {BIDANG[k.bidang]?.nama}</p>
            <h1 className="mt-1 text-3xl leading-tight font-bold">{k.nama}</h1>
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[1.05rem]">
              <dt className="text-[#5b6b64]">Anggaran</dt>
              <dd className="angka font-bold">{rupiah(k.anggaran)}</dd>
              <dt className="text-[#5b6b64]">Sumber dana</dt>
              <dd className="font-semibold">{k.sumber_dana}</dd>
              {k.volume && k.satuan && (
                <>
                  <dt className="text-[#5b6b64]">Volume</dt>
                  <dd className="font-semibold">{k.volume.toLocaleString("id-ID")} {k.satuan}</dd>
                </>
              )}
              <dt className="text-[#5b6b64]">Pelaksana</dt>
              <dd className="font-semibold">{k.pelaksana}</dd>
              {k.target_selesai && (
                <>
                  <dt className="text-[#5b6b64]">Target selesai</dt>
                  <dd className="font-semibold">{tanggal(k.target_selesai, true)}</dd>
                </>
              )}
            </dl>
          </div>
          <div className="text-center">
            <div className="mx-auto w-full max-w-[240px] rounded-lg border-2 border-[#0f1f1a] bg-white p-3 [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`Kode QR menuju ${tautan}`} dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="mt-3 text-lg leading-snug font-bold">Pindai untuk cek</p>
            <p className="text-sm text-[#3d4b45]">uang, foto perkembangan, dan beri penilaian</p>
          </div>
        </div>
        <footer className="border-t-2 border-dashed border-[#c9d3cc] px-6 py-3 text-sm text-[#3d4b45]">
          Tidak bisa memindai? Buka <strong className="break-all">{situs.replace(/^https?:\/\//, "")}/desa/{desa.slug}</strong>, lalu pilih tab Kegiatan.
        </footer>
      </article>
    </div>
  );
}
