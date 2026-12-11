import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan privasi",
  description: "Data apa yang dikumpulkan Jernih, untuk apa, berapa lama disimpan, dan hak Anda.",
};

const BAGIAN: { judul: string; isi: React.ReactNode }[] = [
  {
    judul: "Ringkasnya",
    isi: (
      <p>
        Warga bisa melihat data desa dan bertanya <strong>tanpa akun dan tanpa nama</strong>. Kami hanya mengumpulkan data yang benar-benar
        dibutuhkan, tidak menjualnya, tidak memasang iklan, dan tidak memakai pelacak pihak ketiga.
      </p>
    ),
  },
  {
    judul: "Data yang dikumpulkan",
    isi: (
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Isi laporan</strong> (judul, cerita, foto, desa, kegiatan). Tampil untuk publik agar jawabannya bisa dilihat semua warga.</li>
        <li><strong>Nama tampilan</strong>, hanya bila Anda memilih mencantumkan nama.</li>
        <li><strong>Nomor HP atau email</strong>, hanya bila Anda mengisinya. Disimpan terenkripsi dan tidak pernah ditampilkan, termasuk ke perangkat desa.</li>
        <li><strong>Hasil pengecekan kegiatan</strong> (sesuai/belum sesuai) beserta catatan dan foto.</li>
        <li><strong>Lokasi HP saat mengecek</strong>, hanya bila Anda menekan &ldquo;Saya sedang di lokasi&rdquo;. Dipakai untuk menghitung jarak ke titik kegiatan; yang disimpan hanya tanda ya/tidak &ldquo;dicek di lokasi&rdquo;, bukan koordinatnya.</li>
        <li><strong>Akun perangkat desa</strong>: email, nama, jabatan. Nama dan jabatan tampil di setiap kabar dan jawaban sebagai bentuk akuntabilitas.</li>
      </ul>
    ),
  },
  {
    judul: "Perlindungan yang kami terapkan",
    isi: (
      <ul className="list-disc space-y-2 pl-5">
        <li>NIK, nomor HP, dan email yang tertulis di teks publik <strong>disamarkan otomatis</strong>.</li>
        <li>Data lokasi (GPS), merek HP, dan metadata lain <strong>dihapus dari setiap foto</strong> sebelum disimpan.</li>
        <li>Alamat IP tidak disimpan. Untuk mencegah spam, kami hanya menyimpan sidik acak (hash) yang tidak bisa dikembalikan menjadi IP.</li>
        <li>Satu cookie teknis tanpa identitas (&ldquo;jernih-perangkat&rdquo;) dipakai agar satu perangkat hanya memberi satu hasil pengecekan per kegiatan.</li>
        <li>Database memakai Row Level Security; kunci akses rahasia hanya ada di server; koneksi selalu terenkripsi (HTTPS).</li>
        <li>Pilihan tampilan dan draf laporan hanya disimpan di perangkat Anda sendiri.</li>
        <li>Gambar peta dimuat dari server OpenTopoMap/OpenStreetMap; seperti situs lain, server peta dapat melihat alamat IP saat gambar diunduh. Tidak ada data laporan yang dikirim ke sana.</li>
      </ul>
    ),
  },
  {
    judul: "Berapa lama disimpan",
    isi: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Sidik anti-spam: dihapus setelah 1 hari.</li>
        <li>Nomor HP/email pelapor: dihapus 90 hari setelah laporan dinyatakan selesai.</li>
        <li>Laporan, jawaban, dan data anggaran: disimpan sebagai arsip publik keterbukaan desa.</li>
      </ul>
    ),
  },
  {
    judul: "Hak Anda",
    isi: (
      <p>
        Sesuai Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak meminta akses, perbaikan, atau penghapusan data
        pribadi Anda. Simpan kode lacak laporan Anda, lalu sampaikan permintaan melalui pengelola Jernih di desa Anda dengan menyebutkan kode
        tersebut.
      </p>
    ),
  },
  {
    judul: "Saran saat memotret",
    isi: <p>Potret pekerjaannya, bukan orangnya. Hindari wajah, pelat nomor kendaraan, dan dokumen pribadi agar privasi orang lain terjaga.</p>,
  },
];

export default function Privasi() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="label-peta text-contour-ink">Privasi</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Kebijakan privasi</h1>
      <p className="mt-3 text-lg text-ink-2">Bahasa sederhana: data apa yang kami simpan, untuk apa, dan berapa lama.</p>
      <div className="mt-10 space-y-10">
        {BAGIAN.map((b) => (
          <section key={b.judul}>
            <h2 className="text-xl font-bold sm:text-2xl">{b.judul}</h2>
            <div className="mt-3 text-lg leading-relaxed text-ink-2 [&_strong]:text-ink">{b.isi}</div>
          </section>
        ))}
      </div>
      <p className="mt-12 text-ink-2">
        Versi demonstrasi ini memakai data simulasi. <Link href="/tentang#aman" className="font-semibold text-water underline">Lihat detail keamanan</Link>
      </p>
    </div>
  );
}
