import { hariSejak, persen } from "./format";
import type { Kegiatan, KabarKegiatan, Verifikasi } from "./types";

/**
 * Analisis pola dengan Isolation Forest (Liu, Ting & Zhou, 2008).
 *
 * Algoritma machine learning tanpa label: setiap kegiatan diubah menjadi
 * lima angka (fitur), lalu dibangun banyak pohon acak yang memotong data.
 * Kegiatan yang polanya tidak biasa terpisah dengan sedikit potongan, sehingga
 * mendapat skor kejanggalan tinggi. Hasilnya bersifat saran untuk diperiksa,
 * bukan bendera merah dan bukan tuduhan.
 */

export type Pola = {
  skor: number; // 0-100
  tingkat: "rendah" | "sedang" | "tinggi";
  menonjol: string[]; // penjelasan fitur yang paling berbeda dari kegiatan lain
};

const NAMA_FITUR = [
  "biaya per satuan jauh dari kegiatan sejenis",
  "uang keluar jauh mendahului pekerjaan",
  "lama tidak ada kabar",
  "banyak warga menyanggah",
  "melewati target selesai",
];

// nilai minimal agar sebuah fitur pantas disebut menonjol (selaras dengan aturan bendera)
const AMBANG = [0.2, 0.15, 0.5, 0.34, 0.15];

type Data = { kegiatan: Kegiatan[]; kabar: KabarKegiatan[]; verifikasi: Pick<Verifikasi, "kegiatan_id" | "penilaian">[] };

function fitur(k: Kegiatan, d: Data, acuan: Record<string, number>, sekarang: Date): number[] {
  const harga = k.jenis_standar && k.volume && acuan[k.jenis_standar] ? k.anggaran / k.volume / acuan[k.jenis_standar] - 1 : 0;
  const selisih = Math.max(0, persen(k.dana_cair, k.anggaran) - k.progres) / 100;
  const kabarTerakhir = d.kabar.find((c) => c.kegiatan_id === k.id)?.tanggal ?? k.updated_at;
  const sepi = k.status === "berjalan" ? Math.max(0, hariSejak(kabarTerakhir, sekarang)) / 90 : 0;
  const v = d.verifikasi.filter((x) => x.kegiatan_id === k.id);
  const sanggah = v.length ? v.filter((x) => x.penilaian !== "sesuai").length / v.length : 0;
  const telat = k.target_selesai && k.progres < 100 ? Math.max(0, hariSejak(k.target_selesai, sekarang)) / 90 : 0;
  return [harga, selisih, sepi, sanggah, telat];
}

// pembangkit acak dengan benih tetap: hasil sama setiap kali dihitung
function acak(benih: number) {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Simpul = { daun: true; n: number } | { daun: false; f: number; batas: number; kiri: Simpul; kanan: Simpul };

const c = (n: number) => (n <= 1 ? 0 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);

function bangun(data: number[][], tinggi: number, batasTinggi: number, r: () => number): Simpul {
  if (tinggi >= batasTinggi || data.length <= 1) return { daun: true, n: data.length };
  const bisa = data[0].map((_, f) => f).filter((f) => {
    const kol = data.map((x) => x[f]);
    return Math.max(...kol) > Math.min(...kol);
  });
  if (!bisa.length) return { daun: true, n: data.length };
  const f = bisa[Math.floor(r() * bisa.length)];
  const kol = data.map((x) => x[f]);
  const lo = Math.min(...kol), hi = Math.max(...kol);
  const batas = lo + r() * (hi - lo);
  return {
    daun: false,
    f,
    batas,
    kiri: bangun(data.filter((x) => x[f] < batas), tinggi + 1, batasTinggi, r),
    kanan: bangun(data.filter((x) => x[f] >= batas), tinggi + 1, batasTinggi, r),
  };
}

function panjang(x: number[], s: Simpul, tinggi = 0): number {
  if (s.daun) return tinggi + c(s.n);
  return panjang(x, x[s.f] < s.batas ? s.kiri : s.kanan, tinggi + 1);
}

const median = (a: number[]) => {
  const s = [...a].sort((p, q) => p - q);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const cache = new WeakMap<object, Map<string, Pola>>();

/** Skor kejanggalan pola untuk semua kegiatan yang sudah berjalan atau selesai. */
export function analisisPola(d: Data, acuan: Record<string, number>, sekarang = new Date()): Map<string, Pola> {
  const ada = cache.get(d);
  if (ada) return ada;
  const hasil = new Map<string, Pola>();
  const aktif = d.kegiatan.filter((k) => k.status !== "rencana");
  if (aktif.length < 8) return hasil;

  const X = aktif.map((k) => fitur(k, d, acuan, sekarang));
  const r = acak(20261218);
  const psi = Math.min(64, X.length);
  const batasTinggi = Math.ceil(Math.log2(psi));
  const hutan = Array.from({ length: 200 }, () => {
    const contoh = Array.from({ length: psi }, () => X[Math.floor(r() * X.length)]);
    return bangun(contoh, 0, batasTinggi, r);
  });

  // penjelasan: fitur yang paling menyimpang dari nilai tengah (z-skor robust)
  const tengah = X[0].map((_, f) => median(X.map((x) => x[f])));
  const sebar = X[0].map((_, f) => Math.max(0.1, median(X.map((x) => Math.abs(x[f] - tengah[f]))) * 1.4826));

  aktif.forEach((k, i) => {
    const eh = hutan.reduce((t, p) => t + panjang(X[i], p), 0) / hutan.length;
    const s = Math.pow(2, -eh / c(psi));
    const skor = Math.round(Math.min(1, Math.max(0, (s - 0.4) / 0.32)) * 100);
    const menonjol = X[i]
      .map((v, f) => ({ f, z: (v - tengah[f]) / sebar[f] }))
      .filter((x) => x.z > 2 && X[i][x.f] >= AMBANG[x.f])
      .sort((a, b) => b.z - a.z)
      .slice(0, 2)
      .map((x) => NAMA_FITUR[x.f]);
    hasil.set(k.id, { skor, tingkat: skor >= 60 && menonjol.length ? "tinggi" : skor >= 40 && menonjol.length ? "sedang" : "rendah", menonjol });
  });
  cache.set(d, hasil);
  return hasil;
}
