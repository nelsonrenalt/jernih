import Link from "next/link";
import { TandaJernih } from "@/components/logo";

export function Kaki() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-forest pb-20 text-forest-ink md:pb-0">
      <div className="kontur-pita absolute inset-0 text-forest-ink/[0.07]" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <TandaJernih className="size-8 text-sawah" title="" />
            <span className="text-xl font-bold">Jernih</span>
          </div>
          <p className="mt-3 max-w-sm text-forest-ink-2">
            Dana desa milik warga. Jernih membantu warga melihat ke mana uang desa mengalir, mengecek buktinya, dan
            bertanya tanpa takut.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-forest-2 px-3 py-1.5 text-sm text-forest-ink">
            Mendukung SDG 16: Perdamaian, Keadilan, dan Kelembagaan yang Tangguh
          </p>
        </div>
        <nav aria-label="Tautan bawah">
          <p className="label-peta text-forest-ink-2">Jelajahi</p>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:underline" href="/desa">Cari desa</Link></li>
            <li><Link className="hover:underline" href="/lapor">Kirim laporan atau pertanyaan</Link></li>
            <li><Link className="hover:underline" href="/lacak">Lacak laporan</Link></li>
            <li><Link className="hover:underline" href="/tentang">Cara kerja dan cara menghitung skor</Link></li>
            <li><Link className="hover:underline" href="/privasi">Kebijakan privasi</Link></li>
          </ul>
        </nav>
        <div>
          <p className="label-peta text-forest-ink-2">Catatan data</p>
          <p className="mt-3 text-sm text-forest-ink-2">
            Seluruh desa, nama orang, dan angka di versi ini adalah <strong className="text-forest-ink">data simulasi</strong> untuk
            keperluan demonstrasi. Foto ilustrasi dari Wikimedia Commons (CC BY-SA 4.0), lihat{" "}
            <Link href="/tentang#kredit" className="underline">kredit foto</Link>. Peta dari OpenStreetMap &amp; OpenTopoMap.
          </p>
        </div>
      </div>
      <div className="relative border-t border-forest-ink/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-forest-ink-2 sm:px-6">
          © {new Date().getFullYear()} Jernih · Dibuat untuk desa-desa di Indonesia
        </p>
      </div>
    </footer>
  );
}
