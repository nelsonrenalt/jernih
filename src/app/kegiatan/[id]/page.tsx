import type { Metadata } from "next";
import Link from "next/link";
import { TombolBagikan, TombolCetak } from "@/components/ui/tombol-bagikan";
import { notFound } from "next/navigation";
import { ChevronRight, Flag, MessageSquarePlus, Camera, Info, CircleCheck, CircleAlert, SearchX, MapPin } from "lucide-react";
import { detailKegiatan } from "@/lib/data";
import { BIDANG, JENIS_STANDAR, PENILAIAN } from "@/lib/istilah";
import { persen, relatif, rupiah, tanggal } from "@/lib/format";
import { LabelSimulasi, LencanaStatusKegiatan } from "@/components/ui/lencana";
import { DuaBilah } from "@/components/ui/dua-bilah";
import { Foto } from "@/components/ui/foto";
import { Kartu } from "@/components/ui/kartu";
import { TitikLokasi } from "@/components/ui/titik";
import { Peta } from "@/components/peta/peta";
import { UtasLaporan } from "@/components/laporan/utas-laporan";
import { FormVerifikasi } from "@/components/kegiatan/form-verifikasi";
import { AnalisisPola } from "@/components/kegiatan/analisis-pola";
import { tombol } from "@/components/ui/tombol";
import { Rp } from "@/components/ui/rp";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = await detailKegiatan(id);
  if (!d) return { title: "Kegiatan tidak ditemukan" };
  return { title: `${d.kegiatan.nama} · Desa ${d.desa.nama}`, description: d.kegiatan.deskripsi };
}

export default async function HalamanKegiatan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await detailKegiatan(id);
  if (!data) notFound();
  const { kegiatan: k, desa, kabar, verifikasi, laporan, acuanHarga } = data;
  const perSatuan = k.volume ? k.anggaran / k.volume : null;
  const v = k.verifikasi;
  const diLokasi = verifikasi.filter((x) => x.di_lokasi).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <nav aria-label="Lokasi halaman" className="text-sm text-ink-2">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/desa" className="hover:text-water hover:underline">Cari desa</Link></li>
          <li aria-hidden><ChevronRight className="size-3.5" /></li>
          <li><Link href={`/desa/${desa.slug}#kegiatan`} className="hover:text-water hover:underline">Desa {desa.nama}</Link></li>
          <li aria-hidden><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="font-semibold text-ink">Kegiatan</li>
        </ol>
      </nav>

      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <LencanaStatusKegiatan status={k.status} />
          <span className="text-sm text-ink-2">Bidang {BIDANG[k.bidang].singkat}</span>
          <LabelSimulasi />
        </div>
        <h1 className="mt-3 flex items-start gap-3 text-[1.9rem] font-bold leading-tight tracking-tight text-balance sm:text-4xl">
          <TitikLokasi warna={k.bendera.length ? "var(--flag)" : k.status === "selesai" ? "var(--ok)" : "var(--water)"} className="mt-2 size-6 shrink-0" />
          {k.nama}
        </h1>
        <p className="mt-3 max-w-3xl text-lg text-ink-2">{k.deskripsi}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TombolBagikan judul={k.nama} teks={`${k.nama} (Desa ${desa.nama}): kemajuan ${k.progres}%. Cek buktinya di Jernih.`} />
          <TombolCetak />
        </div>
      </header>

      {/* Bendera merah di paling atas: hal terpenting untuk warga */}
      {k.bendera.length > 0 && (
        <section aria-labelledby="judul-bendera" className="mt-6 rounded-card border border-flag/30 bg-flag-tint/60 p-5">
          <h2 id="judul-bendera" className="flex items-center gap-2 text-lg font-bold text-flag">
            <Flag className="size-5" aria-hidden /> {k.bendera.length} hal perlu perhatian
          </h2>
          <ul className="mt-3 space-y-3">
            {k.bendera.map((b) => (
              <li key={b.jenis} className="rounded-md bg-surface p-3.5">
                <p className="font-semibold">{b.judul}</p>
                <p className="mt-0.5 text-ink">{b.alasan}</p>
                <p className="mt-1.5 flex gap-1.5 text-sm text-ink-3">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Aturan: {b.aturan}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link href={`/lapor?desa=${desa.slug}&kegiatan=${k.id}`} className={tombol("utama", "md")}>
              <MessageSquarePlus className="size-4" aria-hidden /> Minta penjelasan desa
            </Link>
            <p className="text-sm text-ink-2">Bendera merah bukan tuduhan. Desa dapat menjelaskan, dan jawabannya tampil untuk semua warga.</p>
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="space-y-6">
          {k.pola && <AnalisisPola pola={k.pola} adaBendera={k.bendera.length > 0} />}
          {/* Uang vs pekerjaan */}
          <Kartu className="p-5 sm:p-6">
            <h2 className="text-xl font-bold">Uang dibanding pekerjaan</h2>
            <p className="mt-1 text-ink-2">Keduanya seharusnya bergerak bersamaan.</p>
            <div className="mt-5">
              <DuaBilah anggaran={k.anggaran} danaCair={k.dana_cair} progres={k.progres} />
            </div>
            {perSatuan && k.satuan && (
              <div className="mt-5 rounded-md bg-paper p-4">
                <p className="text-sm text-ink-2">Biaya per {k.satuan} {k.jenis_standar ? `(${JENIS_STANDAR[k.jenis_standar] ?? ""})` : ""}</p>
                <p className="angka mt-0.5 text-xl font-bold">{rupiah(Math.round(perSatuan))}</p>
                {acuanHarga && (
                  <p className="mt-1 text-sm text-ink-2">
                    Nilai tengah kegiatan sejenis di desa lain: <strong className="angka">{rupiah(Math.round(acuanHarga))}</strong>{" "}
                    ({perSatuan > acuanHarga ? `${Math.round((perSatuan / acuanHarga - 1) * 100)}% lebih mahal` : `${Math.round((1 - perSatuan / acuanHarga) * 100)}% lebih murah`})
                  </p>
                )}
              </div>
            )}
          </Kartu>

          {/* Jejak foto perkembangan */}
          <Kartu className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Camera className="size-5 text-contour-ink" aria-hidden /> Jejak perkembangan</h2>
            <p className="mt-1 text-ink-2">Catatan dan foto yang diunggah perangkat desa, dari yang terbaru.</p>
            {kabar.length === 0 ? (
              <p className="mt-4 rounded-md border border-dashed border-line-strong p-5 text-center text-ink-2">Belum ada kabar perkembangan.</p>
            ) : (
              <ol className="relative mt-5 space-y-6 border-l-2 border-dashed border-contour/50 pl-6">
                {kabar.map((c) => (
                  <li key={c.id} className="relative">
                    <span className="absolute -left-[33px] top-0.5 grid size-4 place-items-center rounded-full border-2 border-surface bg-contour" aria-hidden />
                    <p className="text-sm text-ink-3">
                      <time dateTime={c.tanggal}>{tanggal(c.tanggal, true)}</time> · {c.oleh}
                    </p>
                    <p className="mt-0.5 font-semibold">Kemajuan {c.progres}% · dana keluar <Rp nilai={c.dana_cair} /></p>
                    <p className="mt-0.5 text-ink-2">{c.catatan}</p>
                    {c.foto && <Foto src={c.foto} alt={`Foto perkembangan ${tanggal(c.tanggal, true)}`} className="mt-3 aspect-[16/10] max-w-lg rounded-md" sizes="(max-width: 768px) 100vw, 520px" />}
                  </li>
                ))}
              </ol>
            )}
          </Kartu>

          {/* Pertanyaan terkait */}
          <section aria-labelledby="judul-tanya">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="judul-tanya" className="text-xl font-bold">Pertanyaan tentang kegiatan ini</h2>
              <Link href={`/lapor?desa=${desa.slug}&kegiatan=${k.id}`} className={tombol("kedua", "sm")}>
                <MessageSquarePlus className="size-4" aria-hidden /> Bertanya
              </Link>
            </div>
            <div className="mt-4 space-y-4">
              {laporan.length === 0 ? (
                <p className="rounded-card border border-dashed border-line-strong bg-surface p-5 text-ink-2">Belum ada pertanyaan tentang kegiatan ini.</p>
              ) : (
                laporan.map((l) => <UtasLaporan key={l.id} laporan={l} tampilkanKegiatan={false} />)
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          {/* Papan informasi kegiatan */}
          <Kartu className="overflow-hidden">
            <div className="bg-forest px-5 py-3 text-forest-ink">
              <h2 className="label-peta">Papan informasi kegiatan</h2>
            </div>
            <dl className="divide-y divide-line px-5">
              <Baris label="Lokasi" nilai={k.lokasi} />
              {k.volume && <Baris label="Volume" nilai={`${k.volume.toLocaleString("id-ID")} ${k.satuan ?? ""}`} />}
              <Baris label="Anggaran" nilai={rupiah(k.anggaran)} angka />
              <Baris label="Sumber dana" nilai={k.sumber_dana} />
              <Baris label="Pelaksana" nilai={k.pelaksana} />
              <Baris label="Mulai" nilai={tanggal(k.mulai, true)} />
              <Baris label="Target selesai" nilai={tanggal(k.target_selesai, true)} />
              <Baris label="Diperbarui" nilai={relatif(k.kabarTerakhir ?? k.updated_at)} />
            </dl>
          </Kartu>

          {k.lat && k.lng && (
            <Peta
              label="Lokasi kegiatan"
              tinggi={240}
              zoom={15}
              titik={[{ id: k.id, lat: k.lat, lng: k.lng, judul: k.nama, keterangan: k.lokasi, jenis: k.bendera.length ? "bendera" : k.status === "selesai" ? "selesai" : "normal" }]}
            />
          )}

          {/* Verifikasi warga */}
          <div id="cek" className="scroll-mt-24" />
          <Kartu className="p-5 sm:p-6" as="section">
            <h2 className="text-xl font-bold">Cek oleh warga</h2>
            {v.total > 0 ? (
              <>
                <p className="mt-1 text-ink-2">
                  {v.total} warga sudah mengecek
                  {diLokasi > 0 && <>, <strong className="text-ink">{diLokasi}</strong> di antaranya terverifikasi di lokasi lewat GPS</>}.
                </p>
                <ul className="mt-4 space-y-2.5">
                  {(
                    [
                      ["sesuai", v.sesuai, "var(--ok)", CircleCheck],
                      ["belum_sesuai", v.belum_sesuai, "var(--warn)", CircleAlert],
                      ["tidak_ditemukan", v.tidak_ditemukan, "var(--flag)", SearchX],
                    ] as const
                  ).map(([kunci, n, warna, Ikon]) => (
                    <li key={kunci}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 font-semibold"><Ikon className="size-4" style={{ color: warna }} aria-hidden />{PENILAIAN[kunci].label}</span>
                        <span className="angka">{n} warga · {persen(n, v.total)}%</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full rounded-full" style={{ width: `${persen(n, v.total)}%`, background: warna }} />
                      </div>
                    </li>
                  ))}
                </ul>
                {verifikasi.filter((x) => x.catatan).slice(0, 3).length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-line pt-4">
                    {verifikasi.filter((x) => x.catatan).slice(0, 3).map((x) => (
                      <li key={x.id} className="text-sm">
                        {x.di_lokasi && <MapPin className="mr-1 inline size-3.5 align-[-2px] text-ok" aria-label="Dicek di lokasi" />}
                        <span className="font-semibold">{PENILAIAN[x.penilaian].label}:</span> <span className="text-ink-2">&ldquo;{x.catatan}&rdquo;</span>
                        <span className="text-ink-3"> · {relatif(x.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="mt-1 text-ink-2">Belum ada warga yang mengecek. Jadilah yang pertama.</p>
            )}
            <div className="mt-5 border-t border-line pt-5">
              <p className="mb-1 font-bold">Sudah melihat kegiatan ini langsung?</p>
              <FormVerifikasi kegiatanId={k.id} lat={k.lat} lng={k.lng} />
            </div>
          </Kartu>
        </aside>
      </div>
    </div>
  );
}

function Baris({ label, nilai, angka }: { label: string; nilai: string; angka?: boolean }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className={`font-semibold ${angka ? "angka" : ""}`}>{nilai}</dd>
    </div>
  );
}
