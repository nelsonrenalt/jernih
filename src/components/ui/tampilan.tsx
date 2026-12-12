"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Moon, Sun, SlidersHorizontal, PersonStanding, Check, X, Volume2, Square } from "lucide-react";
import { tombol } from "./tombol";

/*
 * Pilihan tampilan & aksesibilitas disimpan di perangkat warga (localStorage)
 * dan diterapkan sebagai atribut di <html>. Skrip di layout menerapkannya
 * sebelum halaman tampil agar tidak berkedip.
 */
type Pilihan = {
  huruf: "biasa" | "besar" | "sangat-besar";
  tema: "terang" | "gelap" | "otomatis";
  warna: "biasa" | "buta-warna";
  kontras: "biasa" | "tinggi";
  jarak: "biasa" | "lega";
  tautan: "biasa" | "garis";
  gerak: "biasa" | "kurang";
  angka: "biasa" | "lengkap";
  hemat: "biasa" | "ya";
};
type Kunci = keyof Pilihan;
const BAWAAN: Pilihan = { huruf: "biasa", tema: "otomatis", warna: "biasa", kontras: "biasa", jarak: "biasa", tautan: "biasa", gerak: "biasa", angka: "biasa", hemat: "biasa" };
const SAH: { [K in Kunci]: Pilihan[K][] } = {
  huruf: ["biasa", "besar", "sangat-besar"],
  tema: ["terang", "gelap", "otomatis"],
  warna: ["biasa", "buta-warna"],
  kontras: ["biasa", "tinggi"],
  jarak: ["biasa", "lega"],
  tautan: ["biasa", "garis"],
  gerak: ["biasa", "kurang"],
  angka: ["biasa", "lengkap"],
  hemat: ["biasa", "ya"],
};
const PERISTIWA = "jernih-tampilan";

function baca(): Pilihan {
  const p = { ...BAWAAN };
  try {
    for (const k of Object.keys(SAH) as Kunci[]) {
      const v = localStorage.getItem(`jernih-${k}`);
      if (v && (SAH[k] as string[]).includes(v)) (p as Record<Kunci, string>)[k] = v;
    }
  } catch {}
  return p;
}

function terapkan(p: Pilihan) {
  const el = document.documentElement;
  const gelap = p.tema === "gelap" || (p.tema === "otomatis" && matchMedia("(prefers-color-scheme: dark)").matches);
  el.dataset.tema = gelap ? "gelap" : "terang";
  for (const k of ["huruf", "warna", "kontras", "jarak", "tautan", "gerak", "angka", "hemat"] as const) {
    if (p[k] === "biasa") delete el.dataset[k];
    else el.dataset[k] = p[k];
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", gelap ? "#102e24" : "#1b4636");
}

function simpan<K extends Kunci>(kunci: K, nilai: Pilihan[K]) {
  try {
    localStorage.setItem(`jernih-${kunci}`, nilai);
  } catch {}
  terapkan(baca());
  window.dispatchEvent(new Event(PERISTIWA));
}

let cacheKunci = "";
let cacheNilai: Pilihan = BAWAAN;
function ambil(): Pilihan {
  const p = baca();
  const k = JSON.stringify(p) + document.documentElement.dataset.tema;
  if (k !== cacheKunci) {
    cacheKunci = k;
    cacheNilai = p;
  }
  return cacheNilai;
}
function langgan(cb: () => void) {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const ubah = () => {
    terapkan(baca());
    cb();
  };
  window.addEventListener(PERISTIWA, cb);
  window.addEventListener("storage", ubah);
  mq.addEventListener("change", ubah);
  return () => {
    window.removeEventListener(PERISTIWA, cb);
    window.removeEventListener("storage", ubah);
    mq.removeEventListener("change", ubah);
  };
}
const usePilihan = () => useSyncExternalStore(langgan, ambil, () => BAWAAN);
/** true bila warga memilih "Hemat kuota": peta dan foto menunggu diketuk. */
export const useHemat = () => usePilihan().hemat === "ya";
const useGelap = () => {
  usePilihan();
  return useSyncExternalStore(langgan, () => document.documentElement.dataset.tema === "gelap", () => false);
};

/* ------------------------------------------------------------------------ */
/* Bacakan halaman: suara bahasa Indonesia dari browser (tanpa server)       */
/* ------------------------------------------------------------------------ */
let sedangBicara = false;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());
const tanpaLangganan = () => () => {};

function hentikanBacaan() {
  window.speechSynthesis?.cancel();
  sedangBicara = false;
  kabari();
}

function bacakanHalaman(kecepatan: number) {
  const s = window.speechSynthesis;
  if (!s) return;
  s.cancel();
  const isi = document.getElementById("isi");
  if (!isi) return;
  const klon = isi.cloneNode(true) as HTMLElement;
  klon.querySelectorAll("[aria-hidden='true'], .sr-only-baca-lewati, script, style, svg, .leaflet-container").forEach((n) => n.remove());
  const teks = (klon.innerText || klon.textContent || "").replace(/\s+/g, " ").trim();
  // dipecah per kalimat: Chrome memotong ucapan yang terlalu panjang
  const kalimat = teks.match(/[^.!?]+[.!?]*/g)?.map((k) => k.trim()).filter(Boolean) ?? [];
  const suara = s.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
  kalimat.forEach((k, i) => {
    const u = new SpeechSynthesisUtterance(k.replace(/Rp/g, "rupiah "));
    u.lang = "id-ID";
    u.rate = kecepatan;
    if (suara) u.voice = suara;
    if (i === kalimat.length - 1) u.onend = () => hentikanBacaan();
    s.speak(u);
  });
  sedangBicara = kalimat.length > 0;
  kabari();
}

function useBicara() {
  return useSyncExternalStore(
    (cb) => {
      pendengar.add(cb);
      return () => pendengar.delete(cb);
    },
    () => sedangBicara,
    () => false,
  );
}

/** Pita kecil di bawah layar selama halaman dibacakan, agar mudah dihentikan. */
export function PitaBacaan() {
  const bicara = useBicara();
  if (!bicara) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6">
      <div className="flex items-center gap-3 rounded-full border border-line bg-surface py-2 pl-4 pr-2 shadow-pop">
        <Volume2 className="size-5 text-hutan" aria-hidden />
        <span className="font-semibold">Sedang membacakan halaman</span>
        <button type="button" onClick={hentikanBacaan} className={tombol("utama", "sm", "h-10")}>
          <Square className="size-3.5" aria-hidden /> Berhenti
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */

/** Tombol satu klik untuk berganti tema terang/gelap. */
export function TombolTema() {
  const gelap = useGelap();
  return (
    <button
      type="button"
      onClick={() => simpan("tema", gelap ? "terang" : "gelap")}
      aria-pressed={gelap}
      title={gelap ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
      className="inline-flex size-10 items-center justify-center rounded-full text-forest-ink transition-colors hover:bg-forest-2"
    >
      {gelap ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
      <span className="sr-only">{gelap ? "Tema gelap aktif. Ganti ke tema terang" : "Ganti ke tema gelap"}</span>
    </button>
  );
}

function Segmen<T extends string>({ label, bantuan, nilai, pilihan, onPilih }: { label: string; bantuan?: string; nilai: T; pilihan: [T, string][]; onPilih: (v: T) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <p id={id} className="font-semibold text-ink">{label}</p>
      {bantuan && <p className="text-sm text-ink-3">{bantuan}</p>}
      <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${pilihan.length}, minmax(0, 1fr))` }}>
        {pilihan.map(([v, teks]) => {
          const on = v === nilai;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPilih(v)}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-2 text-sm font-semibold transition-colors ${
                on ? "border-hutan bg-sawah-tint text-ink ring-1 ring-hutan" : "border-line-strong bg-surface text-ink-2 hover:border-hutan hover:text-ink"
              }`}
            >
              {on && <Check className="size-4 shrink-0 text-hutan" aria-hidden />}
              {teks}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Saklar({ label, bantuan, nyala, onUbah }: { label: string; bantuan: string; nyala: boolean; onUbah: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p id={id} className="font-semibold text-ink">{label}</p>
        <p className="text-sm text-ink-3">{bantuan}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={nyala}
        aria-labelledby={id}
        onClick={() => onUbah(!nyala)}
        className={`relative mt-0.5 inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 transition-colors ${nyala ? "border-hutan bg-hutan" : "border-line-strong bg-surface-2"}`}
      >
        <span className={`inline-block size-6 rounded-full bg-surface shadow-card transition-transform ${nyala ? "translate-x-6" : "translate-x-0.5"}`} />
        <span className="sr-only">{nyala ? "Nyala" : "Mati"}</span>
      </button>
    </div>
  );
}

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-line pt-4 first:border-0 first:pt-0">
      <h3 className="label-peta text-contour-ink">{judul}</h3>
      {children}
    </section>
  );
}

type JenisPanel = "tampilan" | "akses";

const KUNCI_PANEL: Record<JenisPanel, Kunci[]> = {
  tampilan: ["tema", "huruf", "angka", "hemat"],
  akses: ["jarak", "tautan", "kontras", "warna", "gerak"],
};

/** Kembalikan pilihan milik satu panel saja; pilihan panel lain tidak tersentuh. */
function kembalikan(kunci: Kunci[]) {
  try {
    for (const k of kunci) localStorage.removeItem(`jernih-${k}`);
  } catch {}
  terapkan(baca());
  window.dispatchEvent(new Event(PERISTIWA));
}

/**
 * Dua menu terpisah di kepala halaman:
 * - "Tampilan"     : selera umum (tema, ukuran huruf), untuk semua warga.
 * - "Aksesibilitas": bantuan untuk penyandang disabilitas (suara, disleksia,
 *   low vision, buta warna, gangguan vestibular).
 */
export function PanelTampilan() {
  return <PanelPengaturan jenis="tampilan" />;
}
export function PanelAksesibilitas() {
  return <PanelPengaturan jenis="akses" />;
}

function PanelPengaturan({ jenis }: { jenis: JenisPanel }) {
  const p = usePilihan();
  const bicara = useBicara();
  const bisaSuara = useSyncExternalStore(tanpaLangganan, () => "speechSynthesis" in window, () => false);
  const [kecepatan, setKecepatan] = useState(0.9);
  const [buka, setBuka] = useState(false);
  const akar = useRef<HTMLDivElement>(null);
  const tombolRef = useRef<HTMLButtonElement>(null);
  const idPanel = useId();

  useEffect(() => {
    if (!buka) return;
    const klik = (e: MouseEvent) => {
      if (!akar.current?.contains(e.target as Node)) setBuka(false);
    };
    const tombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        tombolRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", tombol);
    return () => {
      document.removeEventListener("mousedown", klik);
      document.removeEventListener("keydown", tombol);
    };
  }, [buka]);

  const akses = jenis === "akses";
  const judul = akses ? "Aksesibilitas" : "Tampilan";
  const Ikon = akses ? PersonStanding : SlidersHorizontal;
  const diubah = KUNCI_PANEL[jenis].some((k) => p[k] !== BAWAAN[k]);

  return (
    <div ref={akar} className="relative">
      <button
        ref={tombolRef}
        type="button"
        onClick={() => setBuka((b) => !b)}
        aria-expanded={buka}
        aria-controls={idPanel}
        className={`inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-semibold transition-colors sm:px-3 ${buka ? "bg-sawah text-forest" : "text-forest-ink hover:bg-forest-2"}`}
      >
        <Ikon className="size-5" aria-hidden />
        <span className="hidden xl:inline">{judul}</span>
        <span className="sr-only xl:hidden">{akses ? "Bantuan aksesibilitas" : "Atur tampilan"}</span>
      </button>
      {buka && (
        <div
          id={idPanel}
          role="dialog"
          data-lenis-prevent
          aria-label={akses ? "Bantuan aksesibilitas" : "Atur tampilan"}
          className={`muncul fixed inset-x-3 top-[4.5rem] z-50 flex flex-col overflow-hidden rounded-card border border-line bg-surface text-ink shadow-pop sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-12 sm:max-h-[calc(100dvh-6rem)] sm:w-[24rem] ${akses ? "bottom-3" : "max-h-[calc(100dvh-6rem)]"}`}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <div>
              <p className="text-lg font-bold">{akses ? "Bantuan aksesibilitas" : "Atur tampilan"}</p>
              <p className="text-sm text-ink-3">
                {akses ? "Untuk kebutuhan penglihatan, membaca, dan gerak." : "Sesuaikan dengan selera Anda."}
              </p>
            </div>
            <button type="button" onClick={() => setBuka(false)} className="grid size-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-surface-2" aria-label="Tutup">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {akses ? (
              <>
                {bisaSuara && (
                  <Bagian judul="Suara">
                    <button
                      type="button"
                      onClick={() => (bicara ? hentikanBacaan() : bacakanHalaman(kecepatan))}
                      className={tombol("utama", "md", "min-h-12 w-full")}
                    >
                      {bicara ? <Square className="size-4" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
                      {bicara ? "Berhenti membacakan" : "Bacakan halaman ini"}
                    </button>
                    <Segmen
                      label="Kecepatan suara"
                      nilai={String(kecepatan)}
                      pilihan={[["0.7", "Pelan"], ["0.9", "Sedang"], ["1.15", "Cepat"]]}
                      onPilih={(v) => setKecepatan(Number(v))}
                    />
                  </Bagian>
                )}
                <Bagian judul="Membaca">
                  <Saklar label="Jarak lebih lega" bantuan="Baris dan huruf lebih renggang. Membantu penyandang disleksia." nyala={p.jarak === "lega"} onUbah={(v) => simpan("jarak", v ? "lega" : "biasa")} />
                  <Saklar label="Garis bawah tautan" bantuan="Semua tautan diberi garis bawah agar mudah dikenali." nyala={p.tautan === "garis"} onUbah={(v) => simpan("tautan", v ? "garis" : "biasa")} />
                </Bagian>
                <Bagian judul="Penglihatan">
                  <Saklar label="Kontras tinggi" bantuan="Teks lebih tegas dan hiasan latar disembunyikan." nyala={p.kontras === "tinggi"} onUbah={(v) => simpan("kontras", v ? "tinggi" : "biasa")} />
                  <Saklar label="Ramah buta warna" bantuan="Merah dan hijau diganti jingga dan biru." nyala={p.warna === "buta-warna"} onUbah={(v) => simpan("warna", v ? "buta-warna" : "biasa")} />
                </Bagian>
                <Bagian judul="Gerakan">
                  <Saklar label="Matikan animasi" bantuan="Untuk yang mudah pusing atau sulit fokus." nyala={p.gerak === "kurang"} onUbah={(v) => simpan("gerak", v ? "kurang" : "biasa")} />
                </Bagian>
              </>
            ) : (
              <>
                <Segmen label="Tema" nilai={p.tema} pilihan={[["terang", "Terang"], ["gelap", "Gelap"], ["otomatis", "Ikuti HP"]]} onPilih={(v) => simpan("tema", v)} />
                <Segmen label="Ukuran huruf" nilai={p.huruf} pilihan={[["biasa", "Biasa"], ["besar", "Besar"], ["sangat-besar", "Sangat besar"]]} onPilih={(v) => simpan("huruf", v)} />
                <Segmen
                  label="Penulisan rupiah"
                  bantuan="Lengkap memudahkan mencocokkan dengan baliho APBDes."
                  nilai={p.angka}
                  pilihan={[["biasa", "Rp1,8 M"], ["lengkap", "Rp1.800.000.000"]]}
                  onPilih={(v) => simpan("angka", v)}
                />
                <Saklar
                  label="Hemat kuota"
                  bantuan="Peta dan foto baru dimuat setelah Anda ketuk. Cocok untuk sinyal lemah atau kuota terbatas."
                  nyala={p.hemat === "ya"}
                  onUbah={(v) => simpan("hemat", v ? "ya" : "biasa")}
                />
              </>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
            <p className="text-xs text-ink-3">Tersimpan di perangkat ini.</p>
            {diubah && (
              <button type="button" onClick={() => kembalikan(KUNCI_PANEL[jenis])} className="text-sm font-semibold text-water underline">
                Kembalikan semula
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
