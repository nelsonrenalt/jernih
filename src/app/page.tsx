import Link from "next/link";
import { ArrowRight, Camera, Flag, MessageSquareText, ShieldCheck, Landmark, Users } from "lucide-react";
import { daftarDesa, detailDesa } from "@/lib/data";
import { rupiahRingkas, persen } from "@/lib/format";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LabelSimulasi, LencanaBendera, LencanaPredikat } from "@/components/ui/lencana";
import { DuaBilah } from "@/components/ui/dua-bilah";
import { tombol } from "@/components/ui/tombol";
import { CariDesaCepat } from "@/components/beranda/cari-desa-cepat";
import { ProfilKedalaman } from "@/components/beranda/profil-kedalaman";

export const revalidate = 300;

export default async function Beranda() {
  const [semua, unggulan] = await Promise.all([daftarDesa(), detailDesa("sukamaju")]);
  const contoh = unggulan?.ringkas;
  const kegiatanSorot = unggulan?.kegiatan.filter((k) => k.bendera.length > 0).slice(0, 1)[0] ?? unggulan?.kegiatan[0];
  const totalDana = semua.reduce((n, d) => n + d.pendapatan.anggaran, 0);
  const totalBendera = semua.reduce((n, d) => n + d.jumlahBendera, 0);

  return (
    <>
      {/* ---------- Layar pertama ---------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="kontur absolute inset-0 text-contour/25" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div className="muncul">
            <p className="label-peta text-contour-ink">Transparansi dana desa</p>
            <h1 className="mt-3 text-[2.15rem] font-bold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Ke mana uang desamu mengalir?
            </h1>
            <p className="mt-4 max-w-xl text-lg text-ink-2">
              Lihat berapa dana yang diterima desa, dipakai untuk apa, dan apakah pekerjaannya benar-benar ada. Cek
              buktinya sendiri, lalu bertanya tanpa takut.
            </p>
            <div className="mt-7 max-w-xl">
              <CariDesaCepat desa={semua.map((d) => ({ slug: d.desa.slug, nama: d.desa.nama, kecamatan: d.desa.kecamatan }))} />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-2">
              <Link href="/lapor" className="inline-flex items-center gap-1.5 font-semibold text-water hover:underline">
                <MessageSquareText className="size-4" aria-hidden /> Kirim pertanyaan atau laporan
              </Link>
              <Link href="/lacak" className="inline-flex items-center gap-1.5 font-semibold text-water hover:underline">
                Lacak laporan saya
              </Link>
            </div>
          </div>

          {/* Kartu survei desa contoh: mekanismenya langsung terlihat */}
          {contoh && kegiatanSorot && (
            <div className="muncul [animation-delay:120ms]">
              <div className="rounded-[14px] border border-line bg-surface p-5 shadow-pop sm:p-6">
                <div className="flex items-start gap-4">
                  <CincinSkor skor={contoh.skor.total} predikat={contoh.skor.predikat} />
                  <div className="min-w-0 flex-1">
                    <p className="label-peta text-contour-ink">Kec. {contoh.desa.kecamatan}</p>
                    <p className="mt-0.5 text-2xl font-bold tracking-tight">Desa {contoh.desa.nama}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <LencanaPredikat predikat={contoh.skor.predikat} />
                      <LabelSimulasi />
                    </div>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-line py-4">
                  <div>
                    <dt className="text-sm text-ink-2">Uang masuk tahun ini</dt>
                    <dd className="angka mt-0.5 text-xl font-bold">{rupiahRingkas(contoh.pendapatan.anggaran)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink-2">Sudah dipakai</dt>
                    <dd className="angka mt-0.5 text-xl font-bold">
                      {persen(contoh.belanja.realisasi, contoh.belanja.anggaran)}%
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold leading-snug">{kegiatanSorot.nama}</p>
                    <LencanaBendera jumlah={kegiatanSorot.bendera.length} ringkas satuan="hal perlu perhatian" />
                  </div>
                  <div className="mt-3">
                    <DuaBilah anggaran={kegiatanSorot.anggaran} danaCair={kegiatanSorot.dana_cair} progres={kegiatanSorot.progres} />
                  </div>
                </div>

                <Link href={`/desa/${contoh.desa.slug}`} className={tombol("kedua", "md", "mt-5 w-full")}>
                  Lihat desa ini <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Mengapa penting ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              Uangnya besar, pengawasannya sering tidak terlihat
            </h2>
            <p className="mt-4 text-lg text-ink-2">
              Setiap desa menerima rata-rata sekitar Rp1 miliar Dana Desa per tahun. APBDes wajib diumumkan, tetapi
              biasanya hanya berupa baliho atau papan proyek yang tidak bisa dicek ulang, tidak diperbarui, dan tidak
              bisa ditanya.
            </p>
            <p className="mt-4 text-ink-2">
              Jernih mengubah pengumuman itu menjadi catatan hidup: setiap rupiah dipasangkan dengan bukti, warga bisa
              mengecek ke lokasi, dan setiap pertanyaan tercatat sampai dijawab.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            <Fakta angka="Rp609 T" teks="Dana Desa yang sudah disalurkan pemerintah pusat sepanjang 2015–2024." sumber="Kemenkeu, 2024" />
            <Fakta angka="#1" teks="Desa menjadi sektor dengan kasus korupsi terbanyak pada 2023 dan 2024." sumber="ICW, Tren Penindakan Korupsi" />
            <Fakta angka="187" teks="Kasus korupsi di sektor desa sepanjang 2023, naik dari 17 kasus pada 2016." sumber="ICW, 2024" />
            <Fakta angka="75 ribu+" teks="Desa di Indonesia yang masing-masing mengelola APBDes sendiri." sumber="Kemendagri" />
          </ul>
        </div>
      </section>

      {/* ---------- Menyelam ke inti anggaran ---------- */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="max-w-2xl text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Selami dari angka besar sampai ke dasar buktinya
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-2">
            Seperti membaca peta kedalaman: makin dalam, makin rinci. Setiap lapisan bisa dibuka dengan satu ketukan.
          </p>
          <ProfilKedalaman />
        </div>
      </section>

      {/* ---------- Dua sisi ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Peran
            ikon={<Users className="size-6" aria-hidden />}
            judul="Untuk warga"
            poin={[
              { ikon: <Landmark className="size-4" aria-hidden />, teks: "Lihat uang masuk dan dipakai untuk apa, dalam bahasa sehari-hari." },
              { ikon: <Camera className="size-4" aria-hidden />, teks: "Cek kegiatan di lokasi, lalu tandai sesuai atau tidak sesuai." },
              { ikon: <ShieldCheck className="size-4" aria-hidden />, teks: "Bertanya atau melapor tanpa nama. Kontak Anda tidak pernah ditampilkan." },
            ]}
            aksi={<Link href="/desa" className={tombol("utama", "md")}>Cari desa saya <ArrowRight className="size-4" aria-hidden /></Link>}
          />
          <Peran
            ikon={<Landmark className="size-6" aria-hidden />}
            judul="Untuk perangkat desa"
            poin={[
              { ikon: <Landmark className="size-4" aria-hidden />, teks: "Umumkan APBDes dan realisasinya tanpa perlu mencetak baliho baru." },
              { ikon: <Camera className="size-4" aria-hidden />, teks: "Unggah foto perkembangan kegiatan langsung dari ponsel." },
              { ikon: <Flag className="size-4" aria-hidden />, teks: "Jawab pertanyaan warga dan lihat skor keterbukaan desa naik." },
            ]}
            aksi={<Link href="/masuk" className={tombol("kedua", "md")}>Masuk sebagai perangkat desa</Link>}
          />
        </div>
      </section>

      {/* ---------- Desa yang dipantau ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Desa yang sudah terbuka</h2>
            <p className="mt-2 text-ink-2">
              {semua.length} desa · {rupiahRingkas(totalDana)} dana dipantau · {totalBendera} kegiatan perlu perhatian
            </p>
          </div>
          <Link href="/desa" className={tombol("hantu", "md")}>
            Semua desa <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {[...semua].sort((a, b) => b.skor.total - a.skor.total).slice(0, 4).map((d) => (
            <li key={d.desa.id}>
              <Link href={`/desa/${d.desa.slug}`} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-paper sm:px-5">
                <CincinSkor skor={d.skor.total} predikat={d.skor.predikat} ukuran="kecil" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">Desa {d.desa.nama}</p>
                  <p className="text-sm text-ink-2">Kec. {d.desa.kecamatan}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="angka font-semibold">{rupiahRingkas(d.pendapatan.anggaran)}</p>
                  <p className="text-sm text-ink-2">dipakai {persen(d.belanja.realisasi, d.belanja.anggaran)}%</p>
                </div>
                <LencanaBendera jumlah={d.jumlahBendera} ringkas satuan="kegiatan perlu perhatian" />
                <ArrowRight className="size-4 text-ink-3" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Fakta({ angka, teks, sumber }: { angka: string; teks: string; sumber: string }) {
  return (
    <li className="bg-surface p-5">
      <p className="angka text-3xl font-bold tracking-tight text-hutan">{angka}</p>
      <p className="mt-2 text-ink">{teks}</p>
      <p className="mt-2 text-sm text-ink-3">Sumber: {sumber}</p>
    </li>
  );
}

function Peran({ ikon, judul, poin, aksi }: { ikon: React.ReactNode; judul: string; poin: { ikon: React.ReactNode; teks: string }[]; aksi: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-card border border-line bg-surface p-6 shadow-card">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-forest text-sawah">{ikon}</span>
        <h3 className="text-xl font-bold">{judul}</h3>
      </div>
      <ul className="mt-5 flex-1 space-y-3.5">
        {poin.map((p) => (
          <li key={p.teks} className="flex gap-3 text-ink">
            <span className="mt-1 text-contour-ink">{p.ikon}</span>
            <span>{p.teks}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">{aksi}</div>
    </div>
  );
}
