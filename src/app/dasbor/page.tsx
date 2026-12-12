import Link from "next/link";
import { ArrowRight, Camera, Flag, MessagesSquare, Wallet, LogOut, ExternalLink } from "lucide-react";
import { wajibPerangkat } from "@/lib/sesi";
import { dataDasbor } from "@/lib/data";
import { hariSejak, persen, relatif } from "@/lib/format";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LencanaPredikat } from "@/components/ui/lencana";
import { Kartu } from "@/components/ui/kartu";
import { TombolResetDemo } from "@/components/dasbor/tombol-reset";
import { keluar } from "@/lib/aksi/perangkat";
import { AKUN_DEMO } from "@/lib/demo/data";
import { supabaseSesi } from "@/lib/supabase/server";
import { Rp } from "@/components/ui/rp";

export default async function Dasbor() {
  const p = await wajibPerangkat();
  const d = await dataDasbor(p.desa_id);
  const sb = await supabaseSesi();
  const { data: u } = await sb.auth.getUser();
  const demo = u.user?.email === AKUN_DEMO.email;

  const belumDijawab = d.laporan.filter((l) => !l.ditanggapi_at);
  const butuhFoto = d.kegiatan.filter((k) => k.status === "berjalan" && hariSejak(k.kabarTerakhir ?? k.updated_at) > 14);
  const berbendera = d.kegiatan.filter((k) => k.bendera.length);
  const anggaranLama = hariSejak(d.ringkas.diperbarui) > 30;
  const skorLemah = [...d.ringkas.skor.komponen].sort((a, b) => a.nilai - b.nilai)[0];

  const tugas = [
    belumDijawab.length > 0 && {
      ikon: MessagesSquare,
      judul: `${belumDijawab.length} pertanyaan warga belum dijawab`,
      teks: "Menjawab dalam 7 hari menaikkan skor \"Cepat menjawab\".",
      href: "/dasbor/laporan",
      aksi: "Jawab sekarang",
      penting: belumDijawab.some((l) => hariSejak(l.created_at) > 7),
    },
    butuhFoto.length > 0 && {
      ikon: Camera,
      judul: `${butuhFoto.length} kegiatan butuh foto terbaru`,
      teks: "Lebih dari 2 minggu tanpa kabar. Foto dari ponsel sudah cukup.",
      href: "/dasbor/kegiatan",
      aksi: "Tambah kabar",
      penting: false,
    },
    berbendera.length > 0 && {
      ikon: Flag,
      judul: `${berbendera.length} kegiatan berbendera merah`,
      teks: "Beri penjelasan lewat kabar kegiatan agar warga memahami situasinya.",
      href: "/dasbor/kegiatan",
      aksi: "Lihat kegiatan",
      penting: true,
    },
    anggaranLama && {
      ikon: Wallet,
      judul: "Realisasi anggaran belum diperbarui bulan ini",
      teks: "Perbarui angka realisasi setiap bulan.",
      href: "/dasbor/anggaran",
      aksi: "Perbarui",
      penting: false,
    },
  ].filter(Boolean) as { ikon: typeof Flag; judul: string; teks: string; href: string; aksi: string; penting: boolean }[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Selamat datang, {p.nama.split(" ")[0]}</h1>
          <p className="mt-1 text-ink-2">Ringkasan Desa {d.desa.nama} hari ini.</p>
        </div>
        <div className="flex gap-2 md:hidden">
          <Link href={`/desa/${d.desa.slug}`} className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-3 text-sm font-semibold text-water"><ExternalLink className="size-4" aria-hidden /> Publik</Link>
          <form action={keluar}><button className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line-strong px-3 text-sm font-semibold text-ink-2"><LogOut className="size-4" aria-hidden /> Keluar</button></form>
        </div>
      </div>

      <Kartu className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-6">
        <CincinSkor skor={d.ringkas.skor.total} predikat={d.ringkas.skor.predikat} ukuran="besar" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold">Skor keterbukaan desa</h2>
            <LencanaPredikat predikat={d.ringkas.skor.predikat} />
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {d.ringkas.skor.komponen.map((k) => (
              <li key={k.kunci}>
                <div className="flex justify-between text-sm"><span className="font-semibold">{k.nama}</span><span className="angka">{k.nilai}/25</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-hutan" style={{ width: `${(k.nilai / 25) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-2">
            Paling mudah dinaikkan: <strong className="text-ink">{skorLemah.nama}</strong>. {skorLemah.catatan}
          </p>
        </div>
      </Kartu>

      <section aria-labelledby="judul-tugas">
        <h2 id="judul-tugas" className="text-xl font-bold">Yang perlu dikerjakan</h2>
        {tugas.length === 0 ? (
          <p className="mt-3 rounded-card border border-ok/30 bg-ok-tint p-5 font-semibold text-ok">Semua beres. Data desa terbuka dan semua pertanyaan sudah dijawab.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {tugas.map((t) => (
              <li key={t.judul}>
                <Link href={t.href} className={`group flex items-center gap-4 rounded-card border bg-surface p-4 shadow-card transition-colors hover:border-water/50 ${t.penting ? "border-flag/30" : "border-line"}`}>
                  <span className={`grid size-11 shrink-0 place-items-center rounded-full ${t.penting ? "bg-flag-tint text-flag" : "bg-water-tint text-water"}`}><t.ikon className="size-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{t.judul}</p>
                    <p className="text-sm text-ink-2">{t.teks}</p>
                  </div>
                  <span className="hidden items-center gap-1 font-semibold text-water sm:inline-flex">{t.aksi} <ArrowRight className="size-4" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-4">
        {([
          ["Uang masuk", <Rp key="rp" nilai={d.ringkas.pendapatan.anggaran} />],
          ["Sudah dipakai", `${persen(d.ringkas.belanja.realisasi, d.ringkas.belanja.anggaran)}%`],
          ["Kegiatan aktif", String(d.kegiatan.filter((k) => k.status === "berjalan").length)],
          ["Diperbarui", relatif(d.ringkas.diperbarui)],
        ] as [string, React.ReactNode][]).map(([l, n]) => (
          <div key={l} className="bg-surface p-4"><dt className="text-sm text-ink-2">{l}</dt><dd className="angka mt-1 text-xl font-bold">{n}</dd></div>
        ))}
      </dl>

      {demo && <TombolResetDemo />}
    </div>
  );
}
