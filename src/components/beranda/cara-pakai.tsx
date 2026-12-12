"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Flag, Info, LogIn, MapPin, MessageSquarePlus, PartyPopper, Pause, Play, RotateCcw, Search } from "lucide-react";
import type { KegiatanLengkap, RingkasDesa } from "@/lib/data";
import type { Penilaian } from "@/lib/types";
import { BIDANG, PENILAIAN } from "@/lib/istilah";
import { TandaJernih } from "@/components/logo";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LabelSimulasi, LencanaPredikat, LencanaStatusKegiatan } from "@/components/ui/lencana";
import { DuaBilah } from "@/components/ui/dua-bilah";
import { TitikLokasi } from "@/components/ui/titik";
import { BarisKegiatan } from "@/components/desa/baris-kegiatan";
import { LegendaPeta } from "@/components/peta/peta";
import { IKON, WARNA } from "@/components/kegiatan/form-verifikasi";
import { gsap, useGSAP, bolehGerak } from "@/components/gerak/gsap";
import { TextPlugin } from "gsap/TextPlugin";
import { tombol } from "@/components/ui/tombol";

gsap.registerPlugin(TextPlugin);

const LANGKAH = [
  { judul: "Cari desamu", teks: "Di beranda, ketik nama desa atau kecamatan, lalu pilih desanya. Tidak perlu membuat akun." },
  { judul: "Buka Kegiatan & Peta", teks: "Di halaman desa, buka tab Kegiatan & Peta. Kegiatan bertitik merah perlu perhatian." },
  { judul: "Bandingkan uang dan pekerjaan", teks: "Di halaman kegiatan, baca bendera merahnya. Ada yang janggal? Tekan Minta penjelasan desa, bisa tanpa nama." },
  { judul: "Cek di lokasi", teks: "Sedang di dekat lokasi? Pilih apa yang Anda lihat, tandai lokasi, lalu kirim. Tanpa nama." },
];

/** Skala miniatur: layar asli selebar 375 px diperkecil agar muat di bingkai 280 px. */
const LEBAR = 375;
const SKALA = 280 / LEBAR;

type Props = {
  ringkas: RingkasDesa;
  kegiatan: KegiatanLengkap;
  jumlahPertanyaan: number;
  daftarDesa: { nama: string; kecamatan: string }[];
};

/**
 * Panduan singkat berupa miniatur layar Jernih yang bergerak sendiri, seperti "stories".
 * - Diputar sekali (tidak berulang terus), hanya saat bagian ini terlihat.
 * - Setiap langkah bisa dipilih langsung; ada tombol jeda dan putar ulang.
 * - Saat gerak dikurangi: tidak diputar otomatis, setiap layar langsung tampil
 *   dalam keadaan akhirnya.
 * Miniatur layar disembunyikan dari pembaca layar; teks langkah sudah menjelaskannya.
 */
export function CaraPakai({ ringkas, kegiatan, jumlahPertanyaan, daftarDesa }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const layar = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [aktif, setAktif] = useState(0);
  const [main, setMain] = useState(false);
  const [selesai, setSelesai] = useState(false);
  const [mulai, setMulai] = useState(false);
  const terlihat = useRef(false);

  // mulai saat pertama kali terlihat; jeda otomatis saat keluar layar
  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        terlihat.current = e.isIntersecting;
        el.toggleAttribute("data-luar", !e.isIntersecting);
        if (e.isIntersecting) {
          setMulai((m) => {
            if (!m && bolehGerak()) setMain(true);
            return true;
          });
          tl.current?.resume();
        } else {
          tl.current?.pause();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const wadah = layar.current;
      if (!wadah || !mulai) return;
      const semua = gsap.utils.toArray<HTMLElement>(".mini", wadah);
      semua.forEach((m, i) => gsap.set(m, { autoAlpha: i === aktif ? 1 : 0 }));
      gsap.utils.toArray<HTMLElement>(".isi-bar", akar.current).forEach((b, i) =>
        gsap.set(b, { scaleX: i < aktif ? 1 : 0 }),
      );

      const t = buatAlur(aktif, semua[aktif], daftarDesa);
      const bar = akar.current?.querySelectorAll<HTMLElement>(".isi-bar")[aktif];
      if (bar) t.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: t.duration() }, 0);
      t.eventCallback("onComplete", () => {
        if (aktif < LANGKAH.length - 1) setAktif(aktif + 1);
        else {
          setMain(false);
          setSelesai(true);
        }
      });
      tl.current = t;

      if (!bolehGerak()) {
        t.progress(1, true).pause();
        return;
      }
      // saat dijeda atau dipilih manual, tampilkan layar dalam keadaan akhirnya
      if (main && terlihat.current) t.play();
      else t.progress(1, true).pause();
      return () => t.kill();
    },
    { scope: akar, dependencies: [aktif, mulai], revertOnUpdate: true },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (!main) t.pause();
    else if (t.progress() === 1) t.restart();
    else t.play();
  }, [main]);

  const pilih = (i: number) => {
    setSelesai(false);
    setAktif(i);
  };
  const tombolMain = () => {
    if (selesai) {
      setSelesai(false);
      setAktif(0);
      setMain(true);
      if (aktif === 0) tl.current?.restart();
      return;
    }
    setMain((m) => !m);
  };
  const gerakBoleh = typeof window !== "undefined" && bolehGerak();

  return (
    <div ref={akar} className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_300px] lg:gap-16">
      {/* daftar langkah */}
      <div className="order-2 lg:order-1">
        <ol className="space-y-2">
          {LANGKAH.map((l, i) => {
            const on = i === aktif;
            return (
              <li key={l.judul}>
                <button
                  type="button"
                  onClick={() => pilih(i)}
                  aria-current={on ? "step" : undefined}
                  className={`flex w-full gap-4 rounded-[18px] p-4 text-left transition-colors duration-300 ${
                    on ? "bg-surface shadow-card ring-1 ring-line" : "hover:bg-surface/60"
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors duration-300 ${
                      on ? "bg-hutan text-on-hutan" : "bg-surface-2 text-ink-2"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-lg font-bold">{l.judul}</span>
                    <span className={`mt-0.5 block text-ink-2 ${on ? "" : "max-lg:hidden"}`}>{l.teks}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/desa" className={tombol("utama", "md")}>
            Coba sekarang <ArrowRight className="size-4" aria-hidden />
          </Link>
          {gerakBoleh && mulai && (
            <button type="button" onClick={tombolMain} className={tombol("hantu", "md")}>
              {selesai ? <RotateCcw className="size-4" aria-hidden /> : main ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              {selesai ? "Putar ulang" : main ? "Jeda panduan" : "Lanjutkan panduan"}
            </button>
          )}
        </div>
      </div>

      {/* miniatur layar ponsel */}
      <div className="order-1 mx-auto w-[300px] max-w-full lg:order-2" aria-hidden inert>
        <div className="rounded-[38px] bg-forest p-2.5 shadow-pop ring-1 ring-black/10">
          <div className="relative overflow-hidden rounded-[30px] bg-paper">
            <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-4 pt-2">
              {LANGKAH.map((l) => (
                <span key={l.judul} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/12">
                  <span className="isi-bar block h-full origin-left scale-x-0 rounded-full bg-hutan" />
                </span>
              ))}
            </div>
            <div ref={layar} className="relative mt-2 h-[460px] overflow-hidden">
              <div className="absolute left-0 top-0 origin-top-left" style={{ width: LEBAR, height: 460 / SKALA, transform: `scale(${SKALA})` }}>
                <LayarBeranda daftarDesa={daftarDesa} />
                <div className="contents [&>.mini]:invisible">
                  <LayarDesa ringkas={ringkas} kegiatan={kegiatan} jumlahPertanyaan={jumlahPertanyaan} />
                  <LayarKegiatan kegiatan={kegiatan} desa={ringkas.desa.nama} />
                  <LayarCek />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Alur gerak per layar. Posisi "jari" dihitung saat layar diaktifkan, */
/* dalam koordinat layar asli (sebelum diperkecil).                    */
/* ------------------------------------------------------------------ */
function posisi(target: Element | null, wadah: HTMLElement) {
  if (!target) return { x: 0, y: 0 };
  const a = target.getBoundingClientRect();
  const b = wadah.getBoundingClientRect();
  const k = b.width / wadah.offsetWidth || 1;
  return { x: (a.left - b.left + a.width / 2) / k - 20, y: (a.top - b.top + a.height / 2) / k - 20 };
}

function ketuk(t: gsap.core.Timeline, jari: Element | null, wadah: HTMLElement, target: () => Element | null, pada?: string | number) {
  // posisi dihitung tepat saat jari mulai bergerak (setelah layar bergulir)
  const tujuan = { x: 0, y: 0 };
  t.call(() => Object.assign(tujuan, posisi(target(), wadah)), [], pada);
  t.to(jari, { x: () => tujuan.x, y: () => tujuan.y, autoAlpha: 1, duration: 0.7, ease: "power3.inOut" }, ">");
  t.to(jari, { scale: 0.75, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" });
}

function buatAlur(i: number, m: HTMLElement, daftarDesa: { nama: string; kecamatan: string }[]) {
  const q = gsap.utils.selector(m);
  const jari = q(".jari")[0];
  const gulir = q(".gulir")[0];
  const t = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  gsap.set(jari, { autoAlpha: 0, x: LEBAR / 2, y: 520, scale: 1 });
  gsap.set(gulir, { y: 0 });

  if (i === 0) {
    const ketikan = "Sukamaju";
    const cocok = daftarDesa.filter((d) => d.nama.toLowerCase().startsWith("suka"));
    gsap.set(q(".ketik"), { text: "" });
    gsap.set(q(".contoh"), { autoAlpha: 1 });
    gsap.set(q(".daftar"), { autoAlpha: 0, y: -6 });
    gsap.set(q(".opsi"), { display: "flex" });
    ketuk(t, jari, m, () => q(".kotak-cari")[0], 0.3);
    t.set(q(".contoh"), { autoAlpha: 0 });
    t.to(q(".ketik"), { text: ketikan, duration: 1, ease: "none" }, ">");
    t.to(q(".daftar"), { autoAlpha: 1, y: 0, duration: 0.35 }, "<0.3");
    // daftar menyempit mengikuti ketikan, seperti di beranda
    t.call(() => q(".opsi").forEach((o, n) => ((o as HTMLElement).style.display = n < cocok.length && /sukamaju/i.test(o.textContent ?? "") ? "flex" : "none")), [], ">0.1");
    ketuk(t, jari, m, () => q(".opsi")[0], ">0.3");
    t.to({}, { duration: 0.9 });
  }
  if (i === 1) {
    gsap.set(q(".tab"), { color: "var(--ink-2)" });
    gsap.set(q(".tab-garis"), { backgroundColor: "transparent" });
    gsap.set(q(".tab")[0], { color: "var(--hutan)" });
    gsap.set(q(".tab-garis")[0], { backgroundColor: "var(--hutan)" });
    gsap.set(q(".isi-ringkasan"), { autoAlpha: 1 });
    gsap.set(q(".isi-kegiatan"), { autoAlpha: 0 });
    ketuk(t, jari, m, () => q(".tab")[1], 0.4);
    t.set(q(".tab")[0], { color: "var(--ink-2)" });
    t.set(q(".tab-garis")[0], { backgroundColor: "transparent" });
    t.set(q(".tab")[1], { color: "var(--hutan)" });
    t.set(q(".tab-garis")[1], { backgroundColor: "var(--hutan)" });
    t.set(q(".isi-ringkasan"), { autoAlpha: 0 });
    t.fromTo(q(".isi-kegiatan"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5 });
    t.to(gulir, { y: () => -(q(".isi-kegiatan")[0] as HTMLElement).offsetTop + 120, duration: 1.1, ease: "power2.inOut" }, ">0.4");
    ketuk(t, jari, m, () => q(".isi-kegiatan h3")[0], ">0.1");
    t.to({}, { duration: 0.8 });
  }
  if (i === 2) {
    gsap.set(q(".bendera-merah"), { autoAlpha: 1 });
    t.fromTo(q(".bendera-merah"), { scale: 0.97 }, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 0.4);
    t.to(gulir, { y: () => -(q(".kartu-uang")[0] as HTMLElement).offsetTop + 90, duration: 1.3, ease: "power2.inOut" }, ">0.8");
    t.to(gulir, { y: () => -(q(".minta")[0] as HTMLElement).offsetTop + 260, duration: 1.1, ease: "power2.inOut" }, ">1");
    ketuk(t, jari, m, () => q(".minta")[0], ">0.1");
    t.to({}, { duration: 0.8 });
  }
  if (i === 3) {
    const pilihan = q("input[value='belum_sesuai']")[0] as HTMLInputElement | undefined;
    if (pilihan) pilihan.checked = false;
    gsap.set(q(".lanjutan"), { autoAlpha: 0 });
    gsap.set(q(".gps-tombol"), { display: "inline-flex" });
    gsap.set(q(".gps-hasil"), { display: "none" });
    gsap.set(q(".form-cek"), { display: "block" });
    gsap.set(q(".berhasil"), { display: "none" });
    ketuk(t, jari, m, () => q("input[value='belum_sesuai']")[0]?.nextElementSibling ?? null, 0.4);
    t.call(() => { if (pilihan) pilihan.checked = true; });
    t.to(q(".lanjutan"), { autoAlpha: 1, duration: 0.4 }, ">0.1");
    t.to(gulir, { y: () => -(q(".gps")[0] as HTMLElement).offsetTop + 200, duration: 1, ease: "power2.inOut" }, ">0.3");
    ketuk(t, jari, m, () => q(".gps-tombol")[0], ">0.1");
    t.set(q(".gps-tombol"), { display: "none" });
    t.set(q(".gps-hasil"), { display: "flex" });
    t.to(gulir, { y: () => -(q(".kirim")[0] as HTMLElement).offsetTop + 330, duration: 0.9, ease: "power2.inOut" }, ">0.6");
    ketuk(t, jari, m, () => q(".kirim")[0], ">0.1");
    t.set(q(".form-cek"), { display: "none" });
    t.set(q(".berhasil"), { display: "block" });
    t.set(gulir, { y: 0 });
    t.to(jari, { autoAlpha: 0, duration: 0.3 }, ">0.2");
    t.fromTo(q(".berhasil"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "<");
    t.to({}, { duration: 1.4 });
  }
  return t;
}

/* ---------------- miniatur layar: markup sama dengan halaman asli ---------------- */
function Jari() {
  return (
    <span className="jari pointer-events-none absolute left-0 top-0 z-40 grid size-10 place-items-center rounded-full bg-ink/15 ring-2 ring-ink/50">
      <span className="size-3.5 rounded-full bg-ink/70" />
    </span>
  );
}

/** Kepala halaman versi ponsel, sama dengan components/shell/kepala.tsx */
function KepalaMini() {
  return (
    <div className="butir relative z-10 flex h-16 items-center gap-2.5 bg-forest px-4 text-forest-ink">
      <TandaJernih className="size-8 text-sawah" title="" />
      <span className="text-xl font-bold tracking-tight">Jernih</span>
      <span className="ml-auto inline-flex h-10 items-center gap-2 rounded-full bg-sawah px-3.5 text-sm font-semibold text-forest">
        <LogIn className="size-4" /> Masuk
      </span>
    </div>
  );
}

function LayarBeranda({ daftarDesa }: { daftarDesa: { nama: string; kecamatan: string }[] }) {
  return (
    <div className="mini absolute inset-0 bg-paper">
      <KepalaMini />
      <div className="gulir relative px-4 pt-10">
        <div className="kontur absolute inset-0 text-contour/25" />
        <div className="relative">
          <p className="text-[2.6rem] font-bold leading-[1.02] tracking-[-0.025em] text-ink" style={{ fontFamily: "var(--font-display)" }}>
            Ke mana <span className="stabilo [animation:none]">uang desamu</span> mengalir?
          </p>
          <p className="mt-5 text-lg text-ink-2">Lihat berapa dana yang diterima desa, dipakai untuk apa, dan apakah pekerjaannya benar-benar ada.</p>
          <div className="relative mt-8">
            <p className="mb-2 block font-semibold text-ink">Cari nama desa atau kecamatan</p>
            <div className="flex gap-2">
              <div className="kotak-cari relative flex h-14 flex-1 items-center rounded-full border border-water bg-surface pl-11 pr-3 text-lg text-ink shadow-card ring-3 ring-water/20">
                <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
                <span className="contoh absolute left-11 text-ink-3">Contoh: Sukamaju</span>
                <span className="ketik">Sukamaju</span>
                <span className="ml-0.5 h-6 w-px animate-pulse bg-ink" />
              </div>
              <span className="tbl tbl-utama inline-flex h-14 items-center rounded-full bg-hutan px-7 font-semibold text-on-hutan">Cari</span>
            </div>
            <ul className="daftar absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-card border border-line bg-surface py-1 shadow-pop">
              {daftarDesa.slice(0, 4).map((d, n) => (
                <li key={d.nama} className={`opsi flex items-center gap-3 px-4 py-3 ${n === 0 ? "bg-water-tint" : ""}`}>
                  <MapPin className="size-4 text-contour-ink" />
                  <span className="font-semibold">Desa {d.nama}</span>
                  <span className="text-sm text-ink-2">Kec. {d.kecamatan}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Jari />
    </div>
  );
}

function LayarDesa({ ringkas, kegiatan, jumlahPertanyaan }: { ringkas: RingkasDesa; kegiatan: KegiatanLengkap; jumlahPertanyaan: number }) {
  const { desa, skor } = ringkas;
  const tab: [string, number | null][] = [["Ringkasan", null], ["Kegiatan & Peta", ringkas.jumlahKegiatan], ["Pertanyaan Warga", jumlahPertanyaan]];
  return (
    <div className="mini absolute inset-0 bg-paper">
      <KepalaMini />
      <div className="gulir">
        <section className="relative overflow-hidden border-b border-line bg-surface">
          <div className="kontur-pita absolute inset-0 text-contour/20" />
          <div className="relative px-4 pb-8 pt-6">
            <p className="flex items-center gap-1 text-sm text-ink-2">Cari desa <ChevronRight className="size-3.5" /> <span className="font-semibold text-ink">Desa {desa.nama}</span></p>
            <p className="label-peta mt-5 text-contour-ink">Kec. {desa.kecamatan} · {desa.kabupaten} · {desa.provinsi}</p>
            <div className="mt-1 flex items-center gap-4">
              <CincinSkor skor={skor.total} predikat={skor.predikat} ukuran="sedang" />
              <p className="text-3xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Desa {desa.nama}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <LencanaPredikat predikat={skor.predikat} />
              <LabelSimulasi />
            </div>
          </div>
        </section>
        <div className="border-b border-line bg-paper px-4">
          <div className="flex gap-1 overflow-hidden">
            {tab.map(([l, j]) => (
              <span key={l} className="tab relative inline-flex h-13 shrink-0 items-center gap-2 px-3.5 font-semibold text-ink-2">
                {l}
                {j !== null && <span className="angka rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-2">{j}</span>}
                <span className="tab-garis absolute inset-x-2 bottom-0 h-[3px] rounded-t-full" />
              </span>
            ))}
          </div>
        </div>
        <div className="relative px-4 pt-8">
          <div className="isi-ringkasan absolute inset-x-4 top-8">
            <p className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Dari mana uangnya?</p>
            <div className="mt-3 flex h-10 overflow-hidden rounded-md">
              <span className="w-[54%] bg-seri-1" /><span className="w-[31%] bg-seri-2" /><span className="w-[9%] bg-seri-5" /><span className="w-[6%] bg-seri-3" />
            </div>
          </div>
          <div className="isi-kegiatan space-y-4">
            <div className="grid h-40 place-items-center overflow-hidden rounded-card border border-line bg-surface-2">
              <div className="kontur absolute inset-0 text-contour/20" />
              <TitikLokasi warna="var(--flag)" className="relative size-7" />
            </div>
            <LegendaPeta />
            <ul className="space-y-3">
              <BarisKegiatan k={kegiatan} />
            </ul>
          </div>
        </div>
      </div>
      <Jari />
    </div>
  );
}

function LayarKegiatan({ kegiatan: k, desa }: { kegiatan: KegiatanLengkap; desa: string }) {
  return (
    <div className="mini absolute inset-0 bg-paper">
      <KepalaMini />
      <div className="gulir px-4 py-6">
        <p className="flex flex-wrap items-center gap-1 text-sm text-ink-2">
          Cari desa <ChevronRight className="size-3.5" /> Desa {desa} <ChevronRight className="size-3.5" /> <span className="font-semibold text-ink">Kegiatan</span>
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <LencanaStatusKegiatan status={k.status} />
          <span className="text-sm text-ink-2">Bidang {BIDANG[k.bidang].singkat}</span>
          <LabelSimulasi />
        </div>
        <p className="mt-3 flex items-start gap-3 text-[1.9rem] font-bold leading-tight tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          <TitikLokasi warna="var(--flag)" className="mt-2 size-6 shrink-0" />
          {k.nama}
        </p>
        {k.bendera.length > 0 && (
          <section className="bendera-merah mt-6 rounded-card border border-flag/30 bg-flag-tint/60 p-5">
            <p className="flex items-center gap-2 text-lg font-bold text-flag">
              <Flag className="size-5" /> {k.bendera.length} hal perlu perhatian
            </p>
            <ul className="mt-3 space-y-3">
              {k.bendera.map((b) => (
                <li key={b.jenis} className="rounded-md bg-surface p-3.5">
                  <p className="font-semibold">{b.judul}</p>
                  <p className="mt-0.5 text-ink">{b.alasan}</p>
                  <p className="mt-1.5 flex gap-1.5 text-sm text-ink-3"><Info className="mt-0.5 size-4 shrink-0" /> Aturan: {b.aturan}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <span className="minta tbl tbl-utama inline-flex h-11 items-center gap-2 rounded-full bg-hutan px-5 font-semibold text-on-hutan">
                <MessageSquarePlus className="size-4" /> Minta penjelasan desa
              </span>
            </div>
          </section>
        )}
        <div className="kartu-uang mt-6 rounded-card border border-line bg-surface p-5 shadow-card">
          <p className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Uang dibanding pekerjaan</p>
          <p className="mt-1 text-ink-2">Keduanya seharusnya bergerak bersamaan.</p>
          <div className="mt-5">
            <DuaBilah anggaran={k.anggaran} danaCair={k.dana_cair} progres={k.progres} />
          </div>
        </div>
      </div>
      <Jari />
    </div>
  );
}

function LayarCek() {
  return (
    <div className="mini absolute inset-0 bg-paper">
      <KepalaMini />
      <div className="gulir px-4 py-6">
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <p className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Cek warga</p>
          <div className="mt-5 border-t border-line pt-5">
            <p className="mb-1 font-bold">Sudah melihat kegiatan ini langsung?</p>
            <div className="form-cek space-y-4">
              <div>
                <p className="font-semibold">Apa yang Anda lihat di lokasi?</p>
                <div className="mt-3 grid gap-2">
                  {(Object.keys(PENILAIAN) as Penilaian[]).map((p) => {
                    const Ikon = IKON[p];
                    return (
                      <label key={p} className="relative block">
                        <input type="radio" name="contoh-penilaian" value={p} className="peer sr-only" tabIndex={-1} readOnly />
                        <span className={`flex h-full flex-col gap-0.5 rounded-md border-2 border-line bg-surface px-3.5 py-3 transition-colors ${WARNA[p]}`}>
                          <span className="flex items-center gap-2 font-bold"><Ikon className="size-5" />{PENILAIAN[p].label}</span>
                          <span className="text-sm text-ink-2">{PENILAIAN[p].jelas}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="lanjutan space-y-4">
                <div className="gps rounded-md border border-line bg-paper p-3.5">
                  <span className="gps-tombol tbl tbl-kedua inline-flex h-9 items-center gap-1.5 rounded-full bg-sawah-tint px-3.5 text-sm font-semibold text-hutan ring-1 ring-inset ring-hutan/10">
                    <MapPin className="size-4" /> Saya sedang di lokasi
                  </span>
                  <p className="gps-hasil hidden gap-2 font-semibold text-ok">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    Anda sekitar 120 m dari titik kegiatan. Pengecekan diberi tanda &quot;dicek di lokasi&quot;.
                  </p>
                  <p className="mt-2 text-sm text-ink-3">Boleh dilewati. Lokasi HP hanya dipakai untuk menghitung jarak dan tidak disimpan.</p>
                </div>
                <span className="kirim tbl tbl-utama inline-flex h-13 w-full items-center justify-center rounded-full bg-hutan px-7 font-semibold text-on-hutan">Kirim hasil pengecekan</span>
                <p className="text-sm text-ink-3">Tanpa nama. Satu perangkat hanya dihitung satu kali untuk setiap kegiatan.</p>
              </div>
            </div>
            <div className="berhasil hidden rounded-card border border-ok/30 bg-ok-tint p-5 text-center">
              <PartyPopper className="mx-auto size-8 text-ok" />
              <p className="mt-2 text-lg font-bold text-ok">Terima kasih! Pengecekan Anda tercatat sebagai dicek di lokasi.</p>
              <p className="mt-1 text-ink-2">Penilaian Anda ikut menentukan skor keterbukaan desa. Anda bisa mengubahnya kapan saja dari perangkat ini.</p>
            </div>
          </div>
        </div>
      </div>
      <Jari />
    </div>
  );
}
