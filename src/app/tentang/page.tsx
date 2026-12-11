import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, Camera, Flag, MessageSquareText, ShieldCheck, Lock, Database, RefreshCw } from "lucide-react";
import { ATURAN_BENDERA } from "@/lib/skor";
import { KREDIT_FOTO } from "@/lib/kredit-foto";
import { tombol } from "@/components/ui/tombol";

export const metadata: Metadata = { title: "Tentang Jernih", description: "Masalah yang diselesaikan, cara kerja, cara menghitung skor keterbukaan, dan keamanan data." };

const SIKLUS = [
  { ikon: Eye, judul: "Desa membuka data", teks: "Perangkat desa mengumumkan APBDes, realisasi bulanan, dan setiap kegiatan lengkap dengan lokasinya." },
  { ikon: Camera, judul: "Warga mengecek", teks: "Warga melihat foto perkembangan dan mengecek langsung ke lokasi: sesuai, belum sesuai, atau tidak ditemukan." },
  { ikon: Flag, judul: "Sistem memberi tanda", teks: "Bendera merah muncul otomatis bila angka dan bukti tidak sejalan. Skor keterbukaan dihitung ulang." },
  { ikon: MessageSquareText, judul: "Desa menjawab", teks: "Pertanyaan warga tercatat dengan kode lacak dan dijawab terbuka. Kecepatan menjawab ikut dinilai." },
];

export default function Tentang() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="kontur-pita absolute inset-0 text-contour/20" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <p className="label-peta text-contour-ink">Tentang Jernih</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">Air yang jernih memperlihatkan dasarnya. Begitu juga dana desa.</h1>
          <p className="mt-5 max-w-2xl text-lg text-ink-2">
            Jernih adalah aplikasi web untuk transparansi dan akuntabilitas dana desa. Aplikasi ini dibuat untuk sub-tema
            <strong className="text-ink"> Smart Governance &amp; Public Service</strong> dan mendukung
            <strong className="text-ink"> SDG 16: Perdamaian, Keadilan, dan Kelembagaan yang Tangguh</strong>, khususnya target 16.5
            (mengurangi korupsi) dan 16.6 (lembaga yang efektif, akuntabel, dan transparan).
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-16 px-4 py-14 sm:px-6">
        <section aria-labelledby="masalah">
          <h2 id="masalah" className="text-2xl font-bold tracking-tight sm:text-3xl">Masalahnya</h2>
          <div className="mt-4 space-y-4 text-lg text-ink-2">
            <p>
              Sejak 2015, pemerintah menyalurkan sekitar <strong className="text-ink">Rp609 triliun Dana Desa</strong> (Kemenkeu). Di saat yang sama,
              Indonesia Corruption Watch mencatat <strong className="text-ink">desa sebagai sektor dengan kasus korupsi terbanyak</strong>, yaitu 187 kasus pada
              2023 dan 77 kasus pada 2024.
            </p>
            <p>
              Aturan sudah mewajibkan APBDes diumumkan, tetapi bentuknya baliho dan papan proyek: satu arah, jarang diperbarui,
              tidak terhubung dengan bukti, dan tidak bisa ditanya. Warga yang curiga sering takut bertanya karena identitasnya
              diketahui. Akibatnya penyimpangan baru ketahuan setelah uang habis.
            </p>
          </div>
        </section>

        <section aria-labelledby="solusi">
          <h2 id="solusi" className="text-2xl font-bold tracking-tight sm:text-3xl">Solusinya: satu siklus yang saling mengunci</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {SIKLUS.map((s, i) => (
              <li key={s.judul} className="relative rounded-card border border-line bg-surface p-5 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-forest text-sawah"><s.ikon className="size-5" aria-hidden /></span>
                  <span className="label-peta text-contour-ink">Langkah {i + 1}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold">{s.judul}</h3>
                <p className="mt-1 text-ink-2">{s.teks}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 flex items-center gap-2 text-ink-2"><RefreshCw className="size-4 text-contour-ink" aria-hidden /> Siklus berulang setiap bulan. Desa yang terbuka mendapat skor tinggi yang bisa dilihat semua orang.</p>
        </section>

        <section aria-labelledby="skor" id="skor">
          <h2 id="skor-judul" className="text-2xl font-bold tracking-tight sm:text-3xl">Cara menghitung skor keterbukaan</h2>
          <p className="mt-3 text-lg text-ink-2">Skor 0–100 dari empat komponen yang masing-masing bernilai paling tinggi 25. Semua dihitung otomatis dari data, tidak bisa diisi manual.</p>
          <div className="mt-5 overflow-x-auto rounded-card border border-line bg-surface shadow-card">
            <table className="w-full min-w-[560px] text-left">
              <thead className="border-b border-line bg-paper text-sm text-ink-2">
                <tr><th scope="col" className="px-4 py-3">Komponen</th><th scope="col" className="px-4 py-3">Yang diukur</th><th scope="col" className="px-4 py-3">Nilai penuh bila</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr><td className="px-4 py-3 font-semibold">Anggaran terbuka</td><td className="px-4 py-3 text-ink-2">APBDes terbit, realisasi terisi, kapan terakhir diperbarui</td><td className="px-4 py-3 text-ink-2">Diperbarui dalam 30 hari terakhir</td></tr>
                <tr><td className="px-4 py-3 font-semibold">Bukti di lapangan</td><td className="px-4 py-3 text-ink-2">Kegiatan berjalan/selesai yang punya foto perkembangan</td><td className="px-4 py-3 text-ink-2">Semua kegiatan punya foto dalam 45 hari</td></tr>
                <tr><td className="px-4 py-3 font-semibold">Cepat menjawab</td><td className="px-4 py-3 text-ink-2">Laporan yang dijawab (15 poin) dan dijawab dalam 7 hari (10 poin)</td><td className="px-4 py-3 text-ink-2">Semua laporan dijawab dalam 7 hari</td></tr>
                <tr><td className="px-4 py-3 font-semibold">Dibenarkan warga</td><td className="px-4 py-3 text-ink-2">Hasil pengecekan warga di lokasi</td><td className="px-4 py-3 text-ink-2">Semua pengecekan menyatakan sesuai</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-ink-2">Predikat: <strong>Jernih</strong> (75 ke atas), <strong>Cukup jernih</strong> (50–74), <strong>Keruh</strong> (di bawah 50).</p>

          <h3 className="mt-10 text-xl font-bold">Aturan bendera merah</h3>
          <p className="mt-2 text-ink-2">Bendera merah adalah tanda untuk meminta penjelasan, bukan tuduhan. Setiap bendera selalu menyebut aturan yang memicunya.</p>
          <ul className="mt-4 space-y-3">
            {Object.values(ATURAN_BENDERA).map((a) => (
              <li key={a.judul} className="flex gap-3 rounded-card border border-line bg-surface p-4">
                <Flag className="mt-0.5 size-5 shrink-0 text-flag" aria-hidden />
                <div><p className="font-semibold">{a.judul}</p><p className="text-ink-2">{a.aturan}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pola-judul" id="pola">
          <h2 id="pola-judul" className="text-2xl font-bold tracking-tight sm:text-3xl">Kecerdasan buatan yang bisa dijelaskan</h2>
          <p className="mt-3 text-lg text-ink-2">
            Jernih memakai dua teknik machine learning yang berjalan di server sendiri, gratis, tanpa mengirim data ke pihak lain, dan selalu
            menunjukkan alasannya.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-surface p-5">
              <p className="label-peta text-contour-ink">Deteksi anomali</p>
              <h3 className="mt-1 text-lg font-bold">Analisis pola (Isolation Forest)</h3>
              <p className="mt-2 text-ink-2">
                Setiap kegiatan diubah menjadi lima angka: biaya per satuan dibanding kegiatan sejenis, selisih uang dan pekerjaan, lama tanpa kabar,
                sanggahan warga, dan keterlambatan. Algoritma membangun 200 pohon keputusan acak; kegiatan yang paling cepat &ldquo;terisolasi&rdquo;
                berarti polanya paling tidak biasa dan mendapat skor tinggi.
              </p>
            </div>
            <div className="rounded-card border border-line bg-surface p-5">
              <p className="label-peta text-contour-ink">Visi komputer</p>
              <h3 className="mt-1 text-lg font-bold">Deteksi foto dipakai ulang</h3>
              <p className="mt-2 text-ink-2">
                Setiap foto bukti diberi sidik visual 64 titik (difference hash). Foto yang sama tetap dikenali walau sudah dikompres atau diperkecil.
                Bila foto kabar kegiatan hampir sama dengan foto kegiatan lain, muncul bendera merah &ldquo;Foto bukti dipakai ulang&rdquo;.
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink-3">
            Referensi: Liu, Ting &amp; Zhou (2008), &ldquo;Isolation Forest&rdquo;, IEEE ICDM. Hasil analisis pola adalah saran untuk diperiksa, tidak
            mengubah skor keterbukaan dan bukan tuduhan.
          </p>
        </section>

        <section aria-labelledby="semua">
          <h2 id="semua" className="text-2xl font-bold tracking-tight sm:text-3xl">Bisa dipakai semua orang</h2>
          <p className="mt-3 text-lg text-ink-2">Buka tombol <strong className="text-ink">Tampilan</strong> di bagian atas layar untuk mengatur sesuai kebutuhan.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ["Penglihatan lemah & lansia", "Huruf 3 ukuran, kontras tinggi, garis bawah tautan."],
              ["Tunanetra & belum lancar membaca", "Bacakan halaman dengan suara bahasa Indonesia; cocok dengan pembaca layar."],
              ["Disleksia", "Huruf Atkinson Hyperlegible dan jarak baris yang lebih lega."],
              ["Buta warna", "Mode ramah buta warna; status selalu disertai ikon dan teks."],
              ["Mudah pusing atau sulit fokus", "Matikan semua animasi."],
              ["Sulit mengetik", "Ketik laporan dengan suara; tombol besar minimal 44 piksel; bisa dipakai dengan papan ketik."],
            ].map(([a, b]) => (
              <li key={a} className="rounded-card border border-line bg-surface p-4">
                <p className="font-bold">{a}</p>
                <p className="mt-1 text-ink-2">{b}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="aman">
          <h2 id="aman" className="text-2xl font-bold tracking-tight sm:text-3xl">Keamanan dan privasi</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { ikon: ShieldCheck, judul: "Pelapor terlindungi", teks: "Laporan bisa dikirim tanpa nama. Nama dan kontak disimpan di tabel terpisah yang tidak bisa dibaca publik maupun perangkat desa." },
              { ikon: Lock, judul: "Akses berlapis", teks: "Row Level Security di database, kunci rahasia hanya di server, dan perangkat desa hanya bisa mengubah data desanya sendiri." },
              { ikon: Database, judul: "Jejak perubahan", teks: "Setiap kabar kegiatan dan jawaban mencatat nama serta jabatan perangkat desa yang menulisnya." },
              { ikon: Flag, judul: "Anti-spam", teks: "Pembatasan jumlah kiriman, kolom jebakan bot, pemeriksaan berkas foto, dan satu suara per perangkat untuk setiap kegiatan." },
            ].map((x) => (
              <li key={x.judul} className="rounded-card border border-line bg-surface p-5">
                <x.ikon className="size-6 text-hutan" aria-hidden />
                <p className="mt-3 font-bold">{x.judul}</p>
                <p className="mt-1 text-ink-2">{x.teks}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="nyata">
          <h2 id="nyata" className="text-2xl font-bold tracking-tight sm:text-3xl">Agar bisa dipakai sungguhan</h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-lg text-ink-2">
            <li>Struktur data mengikuti APBDes resmi: sumber pendapatan dan lima bidang belanja.</li>
            <li>Biaya rendah: berjalan di layanan cloud gratis/murah, tidak perlu aplikasi yang harus dipasang. Cukup dibuka dari browser di HP.</li>
            <li>Ramah untuk semua warga: bahasa sehari-hari, huruf besar, tombol &ldquo;Bacakan&rdquo;, foto otomatis diperkecil agar hemat kuota.</li>
            <li>Dapat dikembangkan untuk pendamping desa, BPD, inspektorat, dan dinas PMD yang memantau banyak desa sekaligus.</li>
          </ul>
        </section>

        <section aria-labelledby="kredit" id="kredit">
          <h2 id="kredit-judul" className="text-2xl font-bold tracking-tight">Catatan data dan kredit</h2>
          <p className="mt-3 text-ink-2">
            Seluruh desa, nama orang, dan angka di Jernih versi demonstrasi ini adalah <strong>data simulasi</strong>. Kemiripan dengan
            desa atau orang sungguhan tidak disengaja. Peta: © OpenStreetMap contributors, OpenTopoMap (CC-BY-SA). Ikon: Lucide (ISC).
            Huruf: Atkinson Hyperlegible (SIL Open Font License).
          </p>
          <p className="mt-3 text-ink-2">Foto ilustrasi dari Wikimedia Commons:</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-2">
            {KREDIT_FOTO.map((f) => (
              <li key={f.berkas}>
                &ldquo;{f.judul}&rdquo; oleh {f.pembuat}, {f.lisensi},{" "}
                <a href={f.sumber} className="text-water underline" rel="noopener noreferrer" target="_blank">sumber</a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tim">
          <h2 id="tim" className="text-2xl font-bold tracking-tight">Tim</h2>
          <p className="mt-3 text-ink-2">Dibuat oleh Nelson dan Devina Wiyani Cahyadi untuk Web Application Competition Techcomfest 2027.</p>
          <Link href="/desa" className={tombol("utama", "md", "mt-6")}>Mulai jelajahi desa <ArrowRight className="size-4" aria-hidden /></Link>
        </section>
      </div>
    </div>
  );
}
