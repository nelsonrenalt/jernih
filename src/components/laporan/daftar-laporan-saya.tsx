"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { adaLaporan, hapusLaporan, simpanLaporan, useLaporanSaya } from "@/lib/laporan-saya";
import { tanggal } from "@/lib/format";

/** Daftar laporan dari perangkat ini di halaman Lacak: cukup ketuk, tanpa mengetik kode. */
export function DaftarLaporanSaya() {
  const daftar = useLaporanSaya();
  if (!daftar.length) return null;
  return (
    <section aria-labelledby="judul-laporan-saya" className="mt-8">
      <h2 id="judul-laporan-saya" className="text-xl font-bold">Laporan dari perangkat ini</h2>
      <p className="mt-1 text-sm text-ink-3">Tersimpan otomatis di HP ini saja. Ketuk untuk melihat status dan jawabannya.</p>
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {daftar.map((l) => (
          <li key={l.kode} className="flex items-center">
            <Link href={`/lacak/${l.kode}`} className="group flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 hover:bg-sawah-tint/60">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{l.judul}</span>
                <span className="block text-sm text-ink-2">
                  {l.desa ? `Desa ${l.desa} · ` : ""}
                  {tanggal(l.waktu)} · <span className="angka">{l.kode}</span>
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-hutan" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => hapusLaporan(l.kode)}
              className="mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-4" aria-hidden />
              <span className="sr-only">Hapus {l.judul} dari daftar perangkat ini</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Dipasang di halaman status: bila laporan ini sudah ada di daftar perangkat,
 * datanya diperbarui dan naik ke paling atas. Laporan orang lain yang dibuka
 * lewat tautan tidak otomatis disimpan.
 */
export function IngatLaporan({ kode, judul, desa, waktu }: { kode: string; judul: string; desa?: string; waktu: string }) {
  useEffect(() => {
    if (adaLaporan(kode)) simpanLaporan({ kode, judul, desa, waktu });
  }, [kode, judul, desa, waktu]);
  return null;
}
