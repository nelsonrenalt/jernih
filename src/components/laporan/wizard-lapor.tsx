"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Link2, MessageCircle, Smartphone, HelpCircle, Loader2, MapPin, ShieldCheck, TriangleAlert, Hammer, Lightbulb, UserRound, Search } from "lucide-react";
import { kirimLaporan } from "@/lib/aksi/publik";
import { KATEGORI_LAPORAN } from "@/lib/istilah";
import type { KategoriLaporan } from "@/lib/types";
import { InputFoto } from "@/components/ui/input-foto";
import { TombolDikte } from "@/components/ui/tombol-dikte";
import { tombol } from "@/components/ui/tombol";
import { hapusLaporan, simpanLaporan } from "@/lib/laporan-saya";
import { cekKontak, cekNama, cekPanjang } from "@/lib/validasi";

const POLA_PRIBADI = /[\w.+-]+@[\w-]+\.\w|(?<!\d)\d{10,16}(?!\d)|(?:\+?62|0)8[\d\s.-]{7,13}\d/;

type OpsiDesa = { id: string; slug: string; nama: string; kecamatan: string; kegiatan: { id: string; nama: string }[] };

const IKON_KATEGORI: Record<KategoriLaporan, typeof HelpCircle> = {
  pertanyaan: HelpCircle,
  kejanggalan: TriangleAlert,
  kualitas: Hammer,
  usulan: Lightbulb,
};

// draf disimpan di HP biar nggak hilang kalau sinyal putus. nama & kontak sengaja nggak ikut
const KUNCI_DRAF = "jernih-draf-lapor";
type Draf = { desaId: string; kegiatanId: string; kategori: KategoriLaporan | ""; judul: string; isi: string; anonim: boolean };
const PERISTIWA_DRAF = "jernih-draf";
function langganDraf(cb: () => void) {
  window.addEventListener(PERISTIWA_DRAF, cb);
  return () => window.removeEventListener(PERISTIWA_DRAF, cb);
}
function bacaDraf(): string {
  try {
    return localStorage.getItem(KUNCI_DRAF) ?? "";
  } catch {
    return "";
  }
}
function hapusDraf() {
  try {
    localStorage.removeItem(KUNCI_DRAF);
  } catch {}
  window.dispatchEvent(new Event(PERISTIWA_DRAF));
}

const LANGKAH = ["Desa", "Tentang apa", "Jenis", "Cerita", "Identitas", "Periksa"];

export function WizardLapor({ desa, awalDesaId, awalKegiatanId }: { desa: OpsiDesa[]; awalDesaId: string | null; awalKegiatanId: string | null }) {
  const [hasil, aksi, sedang] = useActionState(kirimLaporan, null);
  const [langkah, setLangkah] = useState(awalDesaId ? (awalKegiatanId ? 2 : 1) : 0);
  const [desaId, setDesaId] = useState(awalDesaId ?? "");
  const [kegiatanId, setKegiatanId] = useState(awalKegiatanId ?? "");
  const [kategori, setKategori] = useState<KategoriLaporan | "">("");
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [anonim, setAnonim] = useState(true);
  const [nama, setNama] = useState("");
  const [kontak, setKontak] = useState("");
  const [cari, setCari] = useState("");
  const [galatLokal, setGalatLokal] = useState<string | null>(null);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [drafDipakai, setDrafDipakai] = useState(false);
  const drafAwal = useSyncExternalStore(langganDraf, bacaDraf, () => "");
  const [drafDiabaikan, setDrafDiabaikan] = useState(false);
  const adaDraf = !drafDipakai && !drafDiabaikan && !judul && !isi && drafAwal.length > 0;

  // autosave draf
  useEffect(() => {
    if (!judul && !isi) return;
    const draf: Draf = { desaId, kegiatanId, kategori, judul, isi, anonim };
    try {
      localStorage.setItem(KUNCI_DRAF, JSON.stringify(draf));
    } catch {}
  }, [desaId, kegiatanId, kategori, judul, isi, anonim]);

  useEffect(() => {
    if (hasil?.ok) hapusDraf();
  }, [hasil]);

  function pakaiDraf() {
    try {
      const x = JSON.parse(drafAwal) as Draf;
      setDesaId(x.desaId);
      setKegiatanId(x.kegiatanId);
      setKategori(x.kategori);
      setJudul(x.judul);
      setIsi(x.isi);
      setAnonim(x.anonim);
      setLangkah(x.desaId ? 3 : 0);
      setDrafDipakai(true);
    } catch {
      hapusDraf();
    }
  }

  const d = desa.find((x) => x.id === desaId);
  const keg = d?.kegiatan.find((x) => x.id === kegiatanId);
  const desaTersaring = useMemo(() => {
    const t = cari.trim().toLowerCase();
    return t ? desa.filter((x) => x.nama.toLowerCase().includes(t) || x.kecamatan.toLowerCase().includes(t)) : desa;
  }, [cari, desa]);

  // cek isian satu langkah, hasilnya pesan per kolom
  function periksa(l: number): Record<string, string> {
    const g: Record<string, string> = {};
    const tulis = (k: string, m: string | null) => { if (m) g[k] = m; };
    if (l === 3) {
      tulis("judul", cekPanjang(judul, 8, "Judul", 140));
      tulis("isi", cekPanjang(isi, 20, "Cerita", 2000));
    }
    if (l === 4) {
      tulis("nama", anonim ? cekNama(nama, false) : (nama.trim() ? cekNama(nama) : "Tulis nama Anda, atau pilih kirim tanpa nama."));
      tulis("kontak", cekKontak(kontak));
    }
    return g;
  }

  function cekSatu(k: "judul" | "isi" | "nama" | "kontak") {
    const g = periksa(k === "judul" || k === "isi" ? 3 : 4);
    setGalat((x) => { const y = { ...x }; if (g[k]) y[k] = g[k]; else delete y[k]; return y; });
  }

  function lanjut() {
    setGalatLokal(null);
    if (langkah === 0 && !desaId) return setGalatLokal("Pilih desa terlebih dahulu.");
    if (langkah === 2 && !kategori) return setGalatLokal("Pilih salah satu jenis.");
    const g = periksa(langkah);
    setGalat(g);
    const pertama = Object.keys(g)[0];
    if (pertama) {
      setGalatLokal("Ada isian yang perlu diperbaiki.");
      requestAnimationFrame(() => document.getElementById(pertama)?.focus());
      return;
    }
    setLangkah((l) => Math.min(LANGKAH.length - 1, l + 1));
    requestAnimationFrame(() => document.getElementById("judul-langkah")?.focus());
  }

  function kembali() {
    setGalatLokal(null);
    setLangkah((l) => Math.max(0, l - 1));
    requestAnimationFrame(() => document.getElementById("judul-langkah")?.focus());
  }

  if (hasil?.ok && hasil.data) return <Berhasil kode={hasil.data.kode} desaSlug={d?.slug} desaNama={d?.nama} judul={judul.trim()} />;

  const galatServer = hasil && !hasil.ok ? hasil : null;

  return (
    <form
      action={aksi}
      className="mt-8"
      noValidate
      onSubmit={(e) => {
        // cuma boleh kirim dari langkah ringkasan, dan semua isian harus beres
        if (langkah !== LANGKAH.length - 1) return e.preventDefault();
        const g = { ...periksa(3), ...periksa(4) };
        if (Object.keys(g).length) {
          e.preventDefault();
          setGalat(g);
          setLangkah(g.judul || g.isi ? 3 : 4);
          setGalatLokal("Ada isian yang perlu diperbaiki.");
        }
      }}
    >
      <input type="hidden" name="desa" value={desaId} />
      <input type="hidden" name="kegiatan" value={kegiatanId} />
      <input type="hidden" name="kategori" value={kategori} />
      <input type="hidden" name="anonim" value={anonim ? "ya" : "tidak"} />
      <input type="text" name="situs" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {adaDraf && (
        <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-card border border-water/40 bg-water-tint p-4">
          <p className="flex-1 font-semibold">Ada laporan yang belum selesai Anda tulis. Mau dilanjutkan?</p>
          <button type="button" onClick={pakaiDraf} className={tombol("utama", "sm")}>Lanjutkan</button>
          <button type="button" onClick={() => { hapusDraf(); setDrafDiabaikan(true); }} className={tombol("hantu", "sm")}>Mulai baru</button>
        </div>
      )}

      {/* penanda langkah */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-ink">Langkah {langkah + 1} dari {LANGKAH.length}</span>
          <span className="text-ink-3">{LANGKAH[langkah]}</span>
        </div>
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {LANGKAH.map((l, i) => (
            <span key={l} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= langkah ? "bg-hutan" : "bg-surface-3"}`} />
          ))}
        </div>
      </div>

      <div className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
        {/* 1. Desa */}
        <section hidden={langkah !== 0}>
          <h2 id={langkah === 0 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Desa mana yang ingin Anda tanyakan?</h2>
          <div className="relative mt-4">
            <label htmlFor="cari-desa" className="sr-only">Cari desa</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-3" aria-hidden />
            <input id="cari-desa" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Ketik nama desa" className="h-12 w-full rounded-md border border-line-strong pl-10 pr-3 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20" />
          </div>
          <fieldset className="mt-3">
            <legend className="sr-only">Pilih desa</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {desaTersaring.map((x) => (
                <PilihanBesar key={x.id} nama="pilih-desa" terpilih={desaId === x.id} onPilih={() => { setDesaId(x.id); setKegiatanId(""); }}>
                  <MapPin className="size-5 shrink-0 text-contour-ink" aria-hidden />
                  <span><span className="block font-bold">Desa {x.nama}</span><span className="text-sm text-ink-2">Kec. {x.kecamatan}</span></span>
                </PilihanBesar>
              ))}
            </div>
            {desaTersaring.length === 0 && <p className="mt-3 text-ink-2">Desa tidak ditemukan. Coba ejaan lain.</p>}
          </fieldset>
        </section>

        {/* 2. Kegiatan */}
        <section hidden={langkah !== 1}>
          <h2 id={langkah === 1 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Tentang kegiatan tertentu?</h2>
          <p className="mt-1 text-ink-2">Pilih kegiatannya, atau pilih &ldquo;Hal lain&rdquo; untuk pertanyaan umum.</p>
          <fieldset className="mt-4">
            <legend className="sr-only">Pilih kegiatan</legend>
            <div className="grid gap-2">
              <PilihanBesar nama="pilih-kegiatan" terpilih={kegiatanId === ""} onPilih={() => setKegiatanId("")}>
                <HelpCircle className="size-5 shrink-0 text-contour-ink" aria-hidden />
                <span className="font-bold">Hal lain / pertanyaan umum tentang dana desa</span>
              </PilihanBesar>
              {d?.kegiatan.map((x) => (
                <PilihanBesar key={x.id} nama="pilih-kegiatan" terpilih={kegiatanId === x.id} onPilih={() => setKegiatanId(x.id)}>
                  <Hammer className="size-5 shrink-0 text-contour-ink" aria-hidden />
                  <span className="font-semibold">{x.nama}</span>
                </PilihanBesar>
              ))}
            </div>
          </fieldset>
        </section>

        {/* 3. Jenis */}
        <section hidden={langkah !== 2}>
          <h2 id={langkah === 2 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Apa yang ingin Anda sampaikan?</h2>
          <fieldset className="mt-4">
            <legend className="sr-only">Jenis laporan</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(Object.keys(KATEGORI_LAPORAN) as KategoriLaporan[]).map((k) => {
                const Ikon = IKON_KATEGORI[k];
                return (
                  <PilihanBesar key={k} nama="pilih-kategori" terpilih={kategori === k} onPilih={() => setKategori(k)}>
                    <Ikon className="size-6 shrink-0 text-water" aria-hidden />
                    <span><span className="block font-bold">{KATEGORI_LAPORAN[k].label}</span><span className="text-sm text-ink-2">{KATEGORI_LAPORAN[k].jelas}</span></span>
                  </PilihanBesar>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* 4. Cerita */}
        <section hidden={langkah !== 3} className="space-y-5">
          <h2 id={langkah === 3 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Ceritakan dengan bahasa Anda sendiri</h2>
          <div>
            <label htmlFor="judul" className="font-semibold">Judul singkat</label>
            <p className="text-sm text-ink-3">Satu kalimat yang merangkum. Contoh: &ldquo;Jalan RT 03 berhenti dikerjakan&rdquo;</p>
            <input id="judul" name="judul" value={judul} required onChange={(e) => { setJudul(e.target.value); if (galat.judul) cekSatu("judul"); }} onBlur={() => judul && cekSatu("judul")} maxLength={140} className={KELAS_KOLOM} aria-invalid={!!(galat.judul || galatServer?.galat?.judul)} aria-describedby="galat-judul" />
            <Galat id="galat-judul" pesan={galat.judul ?? galatServer?.galat?.judul} />
          </div>
          <div>
            <label htmlFor="isi" className="font-semibold">Ceritanya</label>
            <p className="text-sm text-ink-3">Apa yang Anda lihat, di mana, dan kapan.</p>
            <textarea id="isi" name="isi" value={isi} required onChange={(e) => { setIsi(e.target.value); if (galat.isi) cekSatu("isi"); }} onBlur={() => isi && cekSatu("isi")} maxLength={2000} rows={5} className={`${KELAS_KOLOM} h-auto py-3 leading-relaxed`} aria-invalid={!!(galat.isi || galatServer?.galat?.isi)} aria-describedby="galat-isi" />
            <Galat id="galat-isi" pesan={galat.isi ?? galatServer?.galat?.isi} />
            <div className="flex flex-wrap items-start justify-between gap-2">
              <TombolDikte onTeks={(x) => setIsi((v) => (v ? `${v.trimEnd()} ${x}` : x).slice(0, 2000))} />
              <p className="mt-1 text-right text-xs text-ink-3">{isi.length}/2000 · draf tersimpan otomatis</p>
            </div>
            {POLA_PRIBADI.test(`${judul} ${isi}`) ? (
              <p role="status" className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-warn"><ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />Sepertinya ada NIK, nomor HP, atau email. Demi keamanan Anda, bagian itu akan disamarkan otomatis saat dikirim.</p>
            ) : (
              <p className="mt-1 text-sm text-ink-3">Tidak perlu menulis NIK atau nomor HP di sini.</p>
            )}
          </div>
          <InputFoto label="Lampirkan foto bukti" bantuan="Potret pekerjaannya, bukan wajah orang. Lokasi GPS di foto dihapus otomatis. Boleh dilewati." />
        </section>

        {/* 5. Identitas */}
        <section hidden={langkah !== 4} className="space-y-4">
          <h2 id={langkah === 4 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Mau mencantumkan nama?</h2>
          <fieldset>
            <legend className="sr-only">Pilihan identitas</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <PilihanBesar nama="pilih-anonim" terpilih={anonim} onPilih={() => { setAnonim(true); setGalat((x) => { const y = { ...x }; delete y.nama; return y; }); }}>
                <ShieldCheck className="size-6 shrink-0 text-ok" aria-hidden />
                <span><span className="block font-bold">Kirim tanpa nama</span><span className="text-sm text-ink-2">Tampil sebagai &ldquo;Warga&rdquo;. Disarankan jika Anda khawatir.</span></span>
              </PilihanBesar>
              <PilihanBesar nama="pilih-anonim" terpilih={!anonim} onPilih={() => setAnonim(false)}>
                <UserRound className="size-6 shrink-0 text-water" aria-hidden />
                <span><span className="block font-bold">Cantumkan nama</span><span className="text-sm text-ink-2">Nama tampil di samping pertanyaan.</span></span>
              </PilihanBesar>
            </div>
          </fieldset>
          <div>
            <label htmlFor="nama" className="font-semibold">
              Nama {anonim && <span className="text-sm font-normal text-ink-3">(boleh dikosongkan, tidak ditampilkan)</span>}
            </label>
            <input id="nama" name="nama" value={nama} onChange={(e) => { setNama(e.target.value); if (galat.nama) cekSatu("nama"); }} onBlur={() => cekSatu("nama")} maxLength={80} autoComplete="name" required={!anonim} className={KELAS_KOLOM} aria-invalid={!!(galat.nama || galatServer?.galat?.nama)} aria-describedby="galat-nama" />
            <Galat id="galat-nama" pesan={galat.nama ?? galatServer?.galat?.nama} />
          </div>
          <div>
            <label htmlFor="kontak" className="font-semibold">Nomor HP atau email <span className="text-sm font-normal text-ink-3">(boleh dikosongkan)</span></label>
            <p className="text-sm text-ink-3">Disimpan terkunci (terenkripsi), tidak pernah ditampilkan ke siapa pun termasuk perangkat desa, dan dihapus 90 hari setelah laporan selesai. <Link href="/privasi" className="font-semibold text-water underline">Kebijakan privasi</Link></p>
            <input id="kontak" name="kontak" value={kontak} onChange={(e) => { setKontak(e.target.value); if (galat.kontak) cekSatu("kontak"); }} onBlur={() => cekSatu("kontak")} maxLength={80} inputMode="email" autoComplete="off" placeholder="Contoh: 0812 3456 7890 atau nama@gmail.com" className={KELAS_KOLOM} aria-invalid={!!(galat.kontak || galatServer?.galat?.kontak)} aria-describedby="galat-kontak" />
            <Galat id="galat-kontak" pesan={galat.kontak ?? galatServer?.galat?.kontak} />
          </div>
        </section>

        {/* 6. Periksa */}
        <section hidden={langkah !== 5}>
          <h2 id={langkah === 5 ? "judul-langkah" : undefined} tabIndex={-1} className="text-xl font-bold focus:outline-none">Periksa sebelum dikirim</h2>
          <dl className="mt-4 divide-y divide-line rounded-md border border-line">
            <Ringkas label="Desa" nilai={d ? `Desa ${d.nama}, Kec. ${d.kecamatan}` : "-"} ubah={() => setLangkah(0)} />
            <Ringkas label="Tentang" nilai={keg?.nama ?? "Hal umum"} ubah={() => setLangkah(1)} />
            <Ringkas label="Jenis" nilai={kategori ? KATEGORI_LAPORAN[kategori].label : "-"} ubah={() => setLangkah(2)} />
            <Ringkas label="Judul" nilai={judul} ubah={() => setLangkah(3)} />
            <Ringkas label="Cerita" nilai={isi} ubah={() => setLangkah(3)} />
            <Ringkas label="Ditampilkan sebagai" nilai={anonim ? "Warga (tanpa nama)" : nama} ubah={() => setLangkah(4)} />
          </dl>
        </section>

        {(galatLokal || (galatServer && !galatServer.galat?.judul && !galatServer.galat?.isi)) && (
          <p role="alert" className="mt-5 rounded-md bg-flag-tint px-4 py-3 font-semibold text-flag">{galatLokal ?? galatServer?.pesan}</p>
        )}
        {galatServer?.galat && (galatServer.galat.judul || galatServer.galat.isi) && langkah === 5 && (
          <p role="alert" className="mt-5 rounded-md bg-flag-tint px-4 py-3 font-semibold text-flag">
            {galatServer.pesan} <button type="button" className="underline" onClick={() => setLangkah(3)}>Perbaiki cerita</button>
          </p>
        )}

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
          {langkah > 0 ? (
            <button type="button" onClick={kembali} className={tombol("hantu", "md")}>
              <ArrowLeft className="size-4" aria-hidden /> Kembali
            </button>
          ) : <span />}
          {langkah < LANGKAH.length - 1 ? (
            <button key="lanjut" type="button" onClick={lanjut} className={tombol("utama", "lg")}>
              Lanjut <ArrowRight className="size-4" aria-hidden />
            </button>
          ) : (
            <button key="kirim" type="submit" disabled={sedang} className={tombol("utama", "lg")}>
              {sedang ? <><Loader2 className="size-5 animate-spin" aria-hidden /> Mengirim…</> : <><Check className="size-5" aria-hidden /> Kirim sekarang</>}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

const KELAS_KOLOM = "mt-1.5 h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag aria-[invalid=true]:bg-flag-tint/40";

function Galat({ id, pesan }: { id: string; pesan?: string }) {
  if (!pesan) return <span id={id} hidden />;
  return <p id={id} role="alert" className="mt-1 text-sm font-semibold text-flag">{pesan}</p>;
}

function PilihanBesar({ nama, terpilih, onPilih, children }: { nama: string; terpilih: boolean; onPilih: () => void; children: React.ReactNode }) {
  return (
    <label className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border-2 p-3.5 transition-colors ${terpilih ? "border-hutan bg-sawah-tint" : "border-line hover:border-line-strong hover:bg-paper"} has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-water/40`}>
      <input type="radio" name={nama} checked={terpilih} onChange={onPilih} className="sr-only" />
      {children}
      <span className={`ml-auto grid size-6 shrink-0 place-items-center rounded-full border-2 ${terpilih ? "border-hutan bg-hutan text-on-hutan" : "border-line-strong"}`} aria-hidden>
        {terpilih && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </label>
  );
}

function Ringkas({ label, nilai, ubah }: { label: string; nilai: string; ubah: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 p-3.5">
      <div className="min-w-0">
        <dt className="text-sm text-ink-3">{label}</dt>
        <dd className="mt-0.5 whitespace-pre-line break-words font-semibold">{nilai || "-"}</dd>
      </div>
      <button type="button" onClick={ubah} className="shrink-0 text-sm font-semibold text-water hover:underline">Ubah</button>
    </div>
  );
}

function Berhasil({ kode, desaSlug, desaNama, judul }: { kode: string; desaSlug?: string; desaNama?: string; judul: string }) {
  const [tersalin, setTersalin] = useState<"kode" | "tautan" | null>(null);
  const [simpan, setSimpan] = useState(true);
  const tautan = typeof window !== "undefined" ? `${window.location.origin}/lacak/${kode}` : `/lacak/${kode}`;

  // simpan ke HP biar nggak perlu ingat kode. bisa dimatiin kalau HP-nya dipakai bareng
  useEffect(() => {
    if (simpan) simpanLaporan({ kode, judul, desa: desaNama, waktu: new Date().toISOString() });
    else hapusLaporan(kode);
  }, [simpan, kode, judul, desaNama]);

  const salin = async (teks: string, jenis: "kode" | "tautan") => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(jenis);
    } catch {}
  };
  const pesanWa = `Laporan Jernih saya (${kode}). Buka untuk melihat jawaban desa: ${tautan}`;

  return (
    <div className="muncul mt-8 rounded-card border border-ok/30 bg-surface p-6 text-center shadow-pop sm:p-8" role="status">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-ok-tint text-ok"><Check className="size-7" strokeWidth={3} aria-hidden /></span>
      <h2 className="mt-4 text-2xl font-bold">Terkirim. Terima kasih!</h2>
      <p className="mt-2 text-ink-2">
        {simpan
          ? "Anda tidak perlu mencatat apa pun. Laporan ini sudah tersimpan di HP ini; buka menu Lacak kapan saja untuk melihat jawabannya."
          : "Laporan tidak disimpan di HP ini. Simpan tautan atau kode di bawah agar bisa melihat jawabannya nanti."}
      </p>
      <p className="angka mx-auto mt-5 w-fit rounded-md border-2 border-dashed border-hutan bg-sawah-tint px-6 py-3 font-mono text-3xl font-semibold tracking-wider text-hutan">{kode}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href={`/lacak/${kode}`} className={tombol("utama", "md")}>Lihat status laporan</Link>
        <a href={`https://wa.me/?text=${encodeURIComponent(pesanWa)}`} target="_blank" rel="noopener noreferrer" className={tombol("kedua", "md")}>
          <MessageCircle className="size-4" aria-hidden /> Simpan ke WhatsApp
        </a>
        <button type="button" onClick={() => salin(tautan, "tautan")} className={tombol("kedua", "md")}>
          {tersalin === "tautan" ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />} {tersalin === "tautan" ? "Tautan tersalin" : "Salin tautan"}
        </button>
        <button type="button" onClick={() => salin(kode, "kode")} className={tombol("hantu", "md")}>
          {tersalin === "kode" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {tersalin === "kode" ? "Kode tersalin" : "Salin kode"}
        </button>
      </div>
      <label className="mx-auto mt-6 flex max-w-md cursor-pointer items-start gap-3 rounded-md bg-paper p-3.5 text-left">
        <input type="checkbox" checked={simpan} onChange={(e) => setSimpan(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--hutan)]" />
        <span>
          <span className="flex items-center gap-1.5 font-semibold"><Smartphone className="size-4" aria-hidden /> Ingat laporan ini di HP ini</span>
          <span className="block text-sm text-ink-2">Matikan bila HP ini juga dipakai orang lain. Data hanya tersimpan di HP Anda, tidak dikirim ke mana pun.</span>
        </span>
      </label>
      {desaSlug && (
        <Link href={`/desa/${desaSlug}#pertanyaan`} className="mt-5 inline-block font-semibold text-water hover:underline">Kembali ke halaman desa</Link>
      )}
      <p className="mt-6 text-sm text-ink-3">Batas wajar perangkat desa menjawab adalah 7 hari. Jika lewat, hal itu akan menurunkan skor keterbukaan desa.</p>
    </div>
  );
}
