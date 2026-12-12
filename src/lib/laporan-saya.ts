"use client";

import { useSyncExternalStore } from "react";

/**
 * "Laporan saya": daftar kode laporan yang dikirim atau dibuka dari perangkat ini,
 * supaya warga tidak perlu mengingat kode (mengenali lebih mudah daripada mengingat).
 * Hanya disimpan di perangkat (localStorage), tidak pernah dikirim ke server.
 */
export type LaporanSaya = { kode: string; judul: string; desa?: string; waktu: string };

const KUNCI = "jernih-laporan-saya";
const PERISTIWA = "jernih-laporan-saya";
const KOSONG: LaporanSaya[] = [];

let cacheTeks: string | null = null;
let cacheNilai: LaporanSaya[] = KOSONG;

function baca(): LaporanSaya[] {
  let teks: string | null = null;
  try {
    teks = localStorage.getItem(KUNCI);
  } catch {}
  if (teks === cacheTeks) return cacheNilai;
  cacheTeks = teks;
  try {
    const v = JSON.parse(teks ?? "[]");
    cacheNilai = Array.isArray(v) ? v.filter((x) => x && typeof x.kode === "string").slice(0, 20) : KOSONG;
  } catch {
    cacheNilai = KOSONG;
  }
  return cacheNilai;
}

function tulis(daftar: LaporanSaya[]) {
  try {
    if (daftar.length) localStorage.setItem(KUNCI, JSON.stringify(daftar.slice(0, 20)));
    else localStorage.removeItem(KUNCI);
  } catch {}
  window.dispatchEvent(new Event(PERISTIWA));
}

export function simpanLaporan(l: LaporanSaya) {
  const lain = baca().filter((x) => x.kode !== l.kode);
  tulis([l, ...lain]);
}

export function hapusLaporan(kode: string) {
  tulis(baca().filter((x) => x.kode !== kode));
}

export function adaLaporan(kode: string) {
  return baca().some((x) => x.kode === kode);
}

function langgan(cb: () => void) {
  window.addEventListener(PERISTIWA, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PERISTIWA, cb);
    window.removeEventListener("storage", cb);
  };
}

export const useLaporanSaya = () => useSyncExternalStore(langgan, baca, () => KOSONG);
