"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, List, Map as MapIcon, Search, SearchX } from "lucide-react";
import { CincinSkor } from "@/components/ui/cincin-skor";
import { LencanaBendera, LencanaPredikat } from "@/components/ui/lencana";
import { Peta } from "@/components/peta/peta";
import { relatif } from "@/lib/format";
import type { Skor } from "@/lib/skor";
import { tombol } from "@/components/ui/tombol";
import { Rp } from "@/components/ui/rp";

type Baris = {
  slug: string;
  nama: string;
  kecamatan: string;
  lat: number;
  lng: number;
  skor: number;
  predikat: Skor["predikat"];
  masuk: number;
  pakaiPct: number;
  bendera: number;
  laporanTerbuka: number;
  diperbarui: string;
};

const URUT = {
  skor: { label: "Skor tertinggi", fn: (a: Baris, b: Baris) => b.skor - a.skor },
  perhatian: { label: "Paling perlu perhatian", fn: (a: Baris, b: Baris) => b.bendera - a.bendera || a.skor - b.skor },
  nama: { label: "Nama (A–Z)", fn: (a: Baris, b: Baris) => a.nama.localeCompare(b.nama) },
};

export function DaftarDesa({ data, awal, fokusAwal = false, sekarang }: { data: Baris[]; awal: string; fokusAwal?: boolean; sekarang: string }) {
  const [q, setQ] = useState(awal);
  const [kec, setKec] = useState("semua");
  const [urut, setUrut] = useState<keyof typeof URUT>("skor");
  const [tampil, setTampil] = useState<"daftar" | "peta">("daftar");

  const kecamatan = useMemo(() => [...new Set(data.map((d) => d.kecamatan))].sort(), [data]);
  const hasil = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data
      .filter((d) => (kec === "semua" || d.kecamatan === kec) && (!t || d.nama.toLowerCase().includes(t) || d.kecamatan.toLowerCase().includes(t)))
      .sort(URUT[urut].fn);
  }, [data, q, kec, urut]);

  return (
    <div className="mt-8">
      {/* Penyaring: satu baris di atas hasil */}
      <div className="grid grid-cols-1 gap-3 rounded-card border border-line bg-surface p-3 shadow-card sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
        <div className="relative">
          <label htmlFor="cari" className="sr-only">Cari nama desa</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            id="cari"
            data-pintasan-cari
            aria-keyshortcuts="/"
            autoFocus={fokusAwal}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ketik nama desa atau kecamatan"
            className="h-12 w-full rounded-md border border-line-strong bg-surface pl-10 pr-3 text-base focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20"
          />
        </div>
        <div className="flex gap-2">
          <label htmlFor="kec" className="sr-only">Kecamatan</label>
          <select id="kec" value={kec} onChange={(e) => setKec(e.target.value)} className="h-12 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-3 sm:flex-none">
            <option value="semua">Semua kecamatan</option>
            {kecamatan.map((k) => <option key={k} value={k}>Kec. {k}</option>)}
          </select>
          <label htmlFor="urut" className="sr-only">Urutkan</label>
          <select id="urut" value={urut} onChange={(e) => setUrut(e.target.value as keyof typeof URUT)} className="h-12 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-3 sm:flex-none">
            {Object.entries(URUT).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div role="group" aria-label="Tampilan" className="flex rounded-md border border-line-strong p-1">
          {([["daftar", "Daftar", List], ["peta", "Peta", MapIcon]] as const).map(([v, l, Ikon]) => (
            <button
              key={v}
              type="button"
              aria-pressed={tampil === v}
              onClick={() => setTampil(v)}
              className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded px-3 text-sm font-semibold transition-colors ${tampil === v ? "bg-hutan text-on-hutan" : "text-ink-2 hover:bg-surface-2"}`}
            >
              <Ikon className="size-4" aria-hidden /> {l}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-ink-2" aria-live="polite">
        Menampilkan {hasil.length} dari {data.length} desa
      </p>

      {hasil.length === 0 ? (
        <div className="mt-4 rounded-card border border-dashed border-line-strong bg-surface p-10 text-center">
          <SearchX className="mx-auto size-10 text-ink-3" aria-hidden />
          <p className="mt-3 text-lg font-semibold">Desa &quot;{q}&quot; belum ada di Jernih</p>
          <p className="mx-auto mt-1 max-w-md text-ink-2">
            Coba periksa ejaan, atau pilih &quot;Semua kecamatan&quot;. Jika desamu belum bergabung, ajak perangkat desa
            mendaftar.
          </p>
          <button type="button" onClick={() => { setQ(""); setKec("semua"); }} className={tombol("kedua", "md", "mt-5")}>
            Tampilkan semua desa
          </button>
        </div>
      ) : tampil === "peta" ? (
        <Peta
          className="mt-4"
          tinggi={520}
          zoom={11}
          label="Peta desa"
          titik={hasil.map((d) => ({
            id: d.slug,
            lat: d.lat,
            lng: d.lng,
            judul: `Desa ${d.nama}`,
            label: `${d.nama} · ${d.skor}`,
            keterangan: `Kec. ${d.kecamatan} · Skor ${d.skor} (${d.predikat})`,
            href: `/desa/${d.slug}`,
            tautanLabel: "Buka desa",
            jenis: "desa" as const,
          }))}
        />
      ) : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-card">
          {hasil.map((d) => (
            <li key={d.slug}>
              <Link href={`/desa/${d.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-paper sm:px-5 md:grid-cols-[auto_1.4fr_1fr_1fr_auto]">
                <CincinSkor skor={d.skor} predikat={d.predikat} ukuran="kecil" />
                <div className="min-w-0">
                  <p className="text-lg font-bold group-hover:text-water">Desa {d.nama}</p>
                  <p className="text-sm text-ink-2">Kec. {d.kecamatan} · diperbarui {relatif(d.diperbarui, new Date(sekarang))}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 md:hidden">
                    <LencanaPredikat predikat={d.predikat} />
                    <LencanaBendera jumlah={d.bendera} />
                  </div>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm text-ink-2">Uang masuk</p>
                  <p className="angka font-semibold"><Rp nilai={d.masuk} /></p>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm text-ink-2">Sudah dipakai</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-contour" style={{ width: `${d.pakaiPct}%` }} />
                    </div>
                    <span className="angka font-semibold">{d.pakaiPct}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden flex-col items-end gap-1.5 md:flex">
                    <LencanaPredikat predikat={d.predikat} />
                    <LencanaBendera jumlah={d.bendera} />
                  </span>
                  <ArrowRight className="size-5 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-water" aria-hidden />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
