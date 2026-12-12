import type { Metadata } from "next";
import Link from "next/link";
import { TombolBagikan, TombolCetak } from "@/components/ui/tombol-bagikan";
import { notFound } from "next/navigation";
import { ChevronRight, Flag, MessageSquarePlus, UserRound, Users, CalendarClock, MessageCircleQuestion, Download } from "lucide-react";
import { daftarDesa, detailDesa } from "@/lib/data";
import { angkaId, persen, relatif, rupiahLisan, rupiahRingkas, tanggal } from "@/lib/format";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LabelSimulasi, LencanaPredikat } from "@/components/ui/lencana";
import { Bacakan } from "@/components/ui/bacakan";
import { Tabs } from "@/components/ui/tab";
import { JudulBagian, Kartu, Istilah } from "@/components/ui/kartu";
import { SumberDana } from "@/components/grafik/sumber-dana";
import { BelanjaBidang } from "@/components/grafik/belanja-bidang";
import { BarisKegiatan } from "@/components/desa/baris-kegiatan";
import { RincianSkor } from "@/components/desa/rincian-skor";
import { UtasLaporan } from "@/components/laporan/utas-laporan";
import { Peta, LegendaPeta } from "@/components/peta/peta";
import { tombol } from "@/components/ui/tombol";
import { Rp } from "@/components/ui/rp";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const semua = await daftarDesa();
    return semua.map((d) => ({ slug: d.desa.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await detailDesa(slug);
  if (!d) return { title: "Desa tidak ditemukan" };
  return {
    title: `Desa ${d.ringkas.desa.nama}`,
    description: `Uang masuk ${rupiahRingkas(d.ringkas.pendapatan.anggaran)}, sudah dipakai ${persen(d.ringkas.belanja.realisasi, d.ringkas.belanja.anggaran)}%. Skor keterbukaan ${d.ringkas.skor.total}.`,
  };
}

export default async function HalamanDetailDesa({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await detailDesa(slug);
  if (!data) notFound();

  const { ringkas, anggaran, kegiatan, laporan } = data;
  const { desa, skor } = ringkas;
  const pendapatan = anggaran.filter((a) => a.jenis === "pendapatan");
  const belanja = anggaran.filter((a) => a.jenis === "belanja");
  const pctPakai = persen(ringkas.belanja.realisasi, ringkas.belanja.anggaran);
  const berbendera = kegiatan.filter((k) => k.bendera.length > 0);
  const kegiatanUrut = [...kegiatan].sort((a, b) => b.bendera.length - a.bendera.length || (a.status === "rencana" ? 1 : 0) - (b.status === "rencana" ? 1 : 0));
  const belumDijawab = laporan.filter((l) => !l.ditanggapi_at).length;

  const kalimat = `Tahun ${desa.tahun}, Desa ${desa.nama} menerima ${rupiahRingkas(ringkas.pendapatan.anggaran)}. Sejauh ini sudah dipakai ${rupiahRingkas(ringkas.belanja.realisasi)}, atau ${pctPakai} persen dari rencana belanja.`;
  const lisan = `Tahun ${desa.tahun}, Desa ${desa.nama} menerima ${rupiahLisan(ringkas.pendapatan.anggaran)}. Sejauh ini sudah dipakai ${rupiahLisan(ringkas.belanja.realisasi)}, atau ${pctPakai} persen. Ada ${kegiatan.length} kegiatan, ${berbendera.length} di antaranya perlu perhatian. Skor keterbukaan desa ${skor.total} dari 100, predikat ${skor.predikat}.`;

  return (
    <div>
      {/* ---------- Kepala desa: lembar peta ---------- */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="kontur-pita absolute inset-0 text-contour/20" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6">
          <nav aria-label="Lokasi halaman" className="text-sm text-ink-2">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/desa" className="hover:text-water hover:underline">Cari desa</Link></li>
              <li aria-hidden><ChevronRight className="size-3.5" /></li>
              <li aria-current="page" className="font-semibold text-ink">Desa {desa.nama}</li>
            </ol>
          </nav>

          <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-center">
            <div className="hidden md:block">
              <CincinSkor skor={skor.total} predikat={skor.predikat} ukuran="besar" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="label-peta text-contour-ink">
                Kec. {desa.kecamatan} · {desa.kabupaten} · {desa.provinsi}
              </p>
              <div className="mt-1 flex items-center gap-4">
                <CincinSkor skor={skor.total} predikat={skor.predikat} ukuran="sedang" className="md:hidden" />
                <h1 className="text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-tight">Desa {desa.nama}</h1>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <LencanaPredikat predikat={skor.predikat} />
                <LabelSimulasi />
                <span className="text-sm text-ink-3">Diperbarui {relatif(ringkas.diperbarui)}</span>
              </div>
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink">{kalimat}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Bacakan teks={lisan} label="Bacakan ringkasan" />
                <Link href={`/lapor?desa=${desa.slug}`} className={tombol("kedua", "sm", "h-10")}>
                  <MessageSquarePlus className="size-4" aria-hidden /> Tanya desa ini
                </Link>
                <TombolBagikan judul={`Dana Desa ${desa.nama}`} teks={`Lihat ke mana dana Desa ${desa.nama} dipakai: skor keterbukaan ${skor.total}/100.`} />
                <TombolCetak />
              </div>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-4">
            <Angka label="Uang masuk" resmi="Pendapatan" nilai={<Rp nilai={ringkas.pendapatan.anggaran} />} sub={`diterima ${persen(ringkas.pendapatan.realisasi, ringkas.pendapatan.anggaran)}%`} />
            <Angka label="Sudah dipakai" resmi="Realisasi belanja" nilai={`${pctPakai}%`} sub={<><Rp nilai={ringkas.belanja.realisasi} /> dari <Rp nilai={ringkas.belanja.anggaran} /></>} />
            <Angka label="Kegiatan" nilai={String(kegiatan.length)} sub={`${kegiatan.filter((k) => k.status === "selesai").length} selesai`} />
            <Angka
              label="Perlu perhatian"
              nilai={String(berbendera.length)}
              sub={berbendera.length ? "kegiatan berbendera merah" : "tidak ada bendera merah"}
              bendera={berbendera.length > 0}
            />
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <Tabs
          label={`Informasi Desa ${desa.nama}`}
          tabs={[
            {
              id: "ringkasan",
              label: "Ringkasan",
              isi: (
                <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
                  <div className="space-y-6">
                    <Kartu className="p-5 sm:p-6">
                      <JudulBagian judul="Dari mana uangnya?" keterangan={<>Total <Rp nilai={ringkas.pendapatan.anggaran} /> <Istilah resmi="Pendapatan desa" /></>} />
                      <SumberDana pendapatan={pendapatan} />
                    </Kartu>
                    <Kartu className="p-5 sm:p-6">
                      <JudulBagian judul="Dipakai untuk apa?" keterangan={<>Ketuk satu bidang untuk melihat rinciannya <Istilah resmi="Belanja per bidang" /></>} />
                      <BelanjaBidang belanja={belanja} />
                    </Kartu>
                  </div>
                  {/* di HP, bendera merah tampil lebih dulu daripada grafik */}
                  <div className="order-first space-y-6 lg:order-none">
                    <Kartu className={`p-5 sm:p-6 ${berbendera.length ? "border-flag/30" : ""}`}>
                      <h2 className="flex items-center gap-2 text-xl font-bold">
                        <Flag className={`size-5 ${berbendera.length ? "text-flag" : "text-ok"}`} aria-hidden /> Perlu perhatian
                      </h2>
                      {berbendera.length === 0 ? (
                        <p className="mt-2 text-ink-2">Tidak ada kegiatan yang memicu bendera merah. Bagus!</p>
                      ) : (
                        <>
                          <p className="mt-1 text-sm text-ink-2">
                            Bendera merah muncul otomatis dari aturan sederhana. Ini <strong>bukan tuduhan</strong>, melainkan
                            tanda bahwa warga berhak meminta penjelasan.
                          </p>
                          <ul className="mt-4 space-y-3">
                            {berbendera.map((k) => (
                              <li key={k.id}>
                                <Link href={`/kegiatan/${k.id}`} className="block rounded-md border border-flag/25 bg-flag-tint/50 p-3.5 transition-colors hover:bg-flag-tint">
                                  <p className="font-semibold">{k.nama}</p>
                                  {k.bendera.map((b) => (
                                    <p key={b.jenis} className="mt-1 text-sm text-ink-2">
                                      <span className="font-semibold text-flag">{b.judul}.</span> {b.alasan}
                                    </p>
                                  ))}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </Kartu>
                    <Kartu className="p-5 sm:p-6">
                      <h2 className="text-xl font-bold">Tentang desa</h2>
                      <dl className="mt-3 divide-y divide-line">
                        <Info ikon={<UserRound className="size-4" />} label="Kepala desa" nilai={desa.kepala_desa} />
                        <Info ikon={<Users className="size-4" />} label="Penduduk" nilai={`${angkaId(desa.penduduk)} jiwa`} />
                        <Info ikon={<CalendarClock className="size-4" />} label="APBDes ditetapkan" nilai={tanggal(desa.apbdes_terbit, true)} />
                        <Info ikon={<MessageCircleQuestion className="size-4" />} label="Pertanyaan belum dijawab" nilai={String(belumDijawab)} />
                      </dl>
                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-sm">
                        <span className="flex items-center gap-1.5 font-semibold text-ink-2"><Download className="size-4" aria-hidden /> Data terbuka:</span>
                        <a href={`/data/${desa.slug}/anggaran.csv`} className="font-semibold text-water underline">Anggaran (CSV)</a>
                        <a href={`/data/${desa.slug}/kegiatan.csv`} className="font-semibold text-water underline">Kegiatan (CSV)</a>
                        <a href={`/data/${desa.slug}/semua.json`} className="font-semibold text-water underline">JSON</a>
                      </div>
                    </Kartu>
                  </div>
                </div>
              ),
            },
            {
              id: "kegiatan",
              label: "Kegiatan & Peta",
              jumlah: kegiatan.length,
              isi: (
                <div className="space-y-6">
                  <div>
                    <Peta
                      label={`Peta kegiatan Desa ${desa.nama}`}
                      tinggi={380}
                      titik={kegiatan
                        .filter((k) => k.lat && k.lng && (k.lat !== desa.lat || k.lng !== desa.lng))
                        .map((k) => ({
                          id: k.id,
                          lat: k.lat!,
                          lng: k.lng!,
                          judul: k.nama,
                          keterangan: `${k.lokasi} · ${rupiahRingkas(k.anggaran)} · kemajuan ${k.progres}%`,
                          href: `/kegiatan/${k.id}`,
                          tautanLabel: "Lihat bukti",
                          jenis: k.bendera.length ? ("bendera" as const) : k.status === "selesai" ? ("selesai" as const) : ("normal" as const),
                        }))}
                    />
                    <div className="mt-3"><LegendaPeta /></div>
                  </div>
                  <ul className="space-y-4">
                    {kegiatanUrut.map((k) => <BarisKegiatan key={k.id} k={k} />)}
                  </ul>
                </div>
              ),
            },
            {
              id: "pertanyaan",
              label: "Pertanyaan Warga",
              jumlah: laporan.length,
              isi: (
                <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
                  <div className="space-y-4">
                    {laporan.length === 0 ? (
                      <div className="rounded-card border border-dashed border-line-strong bg-surface p-8 text-center">
                        <p className="text-lg font-semibold">Belum ada pertanyaan</p>
                        <p className="mt-1 text-ink-2">Jadilah warga pertama yang bertanya tentang dana Desa {desa.nama}.</p>
                      </div>
                    ) : (
                      laporan.map((l) => <UtasLaporan key={l.id} laporan={l} />)
                    )}
                  </div>
                  <aside className="rounded-card border border-line bg-forest p-5 text-forest-ink lg:sticky lg:top-36">
                    <h2 className="text-lg font-bold">Ada yang ingin ditanyakan?</h2>
                    <p className="mt-2 text-forest-ink-2">
                      Pertanyaan tampil di sini agar semua warga bisa melihat jawabannya. Nama dan nomor Anda tidak pernah
                      ditampilkan.
                    </p>
                    <Link href={`/lapor?desa=${desa.slug}`} className={tombol("terang", "md", "mt-4 w-full")}>
                      <MessageSquarePlus className="size-4" aria-hidden /> Tanya atau lapor
                    </Link>
                  </aside>
                </div>
              ),
            },
            { id: "skor", label: "Skor Keterbukaan", isi: <RincianSkor skor={skor} /> },
          ]}
        />
      </div>
    </div>
  );
}

function Angka({ label, resmi, nilai, sub, bendera }: { label: string; resmi?: string; nilai: React.ReactNode; sub: React.ReactNode; bendera?: boolean }) {
  return (
    <div className="bg-surface p-4 sm:p-5">
      <dt className="text-sm text-ink-2">
        {label} {resmi && <span className="hidden text-ink-3 sm:inline">· {resmi}</span>}
      </dt>
      <dd className={`angka mt-1 text-2xl font-bold tracking-tight sm:text-[1.75rem] ${bendera ? "text-flag" : "text-ink"}`}>{nilai}</dd>
      <dd className="mt-0.5 text-sm text-ink-3">{sub}</dd>
    </div>
  );
}

function Info({ ikon, label, nilai }: { ikon: React.ReactNode; label: string; nilai: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="flex items-center gap-2 text-ink-2"><span className="text-contour-ink" aria-hidden>{ikon}</span>{label}</dt>
      <dd className="text-right font-semibold">{nilai}</dd>
    </div>
  );
}
