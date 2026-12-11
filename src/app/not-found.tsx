import Link from "next/link";
import { tombol } from "@/components/ui/tombol";

export default function TidakDitemukan() {
  return (
    <div className="relative overflow-hidden">
      <div className="kontur absolute inset-0 text-contour/20" aria-hidden />
      <div className="relative mx-auto max-w-lg px-4 py-24 text-center">
        <p className="label-peta text-contour-ink">404 · Titik tidak ada di peta</p>
        <h1 className="mt-3 text-3xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-ink-2">Mungkin alamatnya salah ketik, atau halaman ini sudah dipindahkan.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className={tombol("utama", "md")}>Ke beranda</Link>
          <Link href="/desa" className={tombol("kedua", "md")}>Cari desa</Link>
        </div>
      </div>
    </div>
  );
}
