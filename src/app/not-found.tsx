import Link from "next/link";
import { Search } from "lucide-react";
import { tombol } from "@/components/ui/tombol";
import { LayarGalat } from "@/components/galat/layar-galat";

export default function TidakDitemukan() {
  return (
    <LayarGalat
      label="Titik tidak ada di peta"
      judul="Halaman tidak ditemukan"
      aksi={
        <>
          <Link href="/desa" className={tombol("utama", "md")}>
            <Search className="size-4" aria-hidden /> Cari desa
          </Link>
          <Link href="/" className={tombol("kedua", "md")}>
            Ke beranda
          </Link>
        </>
      }
      catatan="Membuka dari kode QR papan proyek? Kegiatan itu mungkin sudah diperbarui. Cari desanya untuk melihat data terbaru."
    >
      <p>Mungkin alamatnya salah ketik, atau halaman ini sudah dipindahkan.</p>
    </LayarGalat>
  );
}
