const rupiahPenuh = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const angka = new Intl.NumberFormat("id-ID");

/** Rp1.250.000 */
export function rupiah(nilai: number): string {
  return rupiahPenuh.format(nilai).replace(/\s/g, "");
}

/** Rp1,25 M · Rp740 jt · Rp85 rb: dibaca cepat oleh warga */
export function rupiahRingkas(nilai: number): string {
  const abs = Math.abs(nilai);
  const tanda = nilai < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${tanda}Rp${trim(abs / 1_000_000_000)} M`;
  if (abs >= 1_000_000) return `${tanda}Rp${trim(abs / 1_000_000)} jt`;
  if (abs >= 1_000) return `${tanda}Rp${trim(abs / 1_000)} rb`;
  return `${tanda}Rp${abs}`;
}

/** Versi lisan untuk fitur "Bacakan": "1,25 miliar rupiah" */
export function rupiahLisan(nilai: number): string {
  if (nilai >= 1_000_000_000) return `${trim(nilai / 1_000_000_000)} miliar rupiah`;
  if (nilai >= 1_000_000) return `${trim(nilai / 1_000_000)} juta rupiah`;
  if (nilai >= 1_000) return `${trim(nilai / 1_000)} ribu rupiah`;
  return `${nilai} rupiah`;
}

function trim(n: number): string {
  const digits = n >= 100 ? 0 : n >= 10 ? 1 : 2;
  return n.toLocaleString("id-ID", { maximumFractionDigits: digits });
}

export function persen(bagian: number, total: number): number {
  if (!total) return 0;
  return Math.round((bagian / total) * 100);
}

export function angkaId(n: number): string {
  return angka.format(n);
}

const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const bulanPanjang = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function tanggal(iso: string | null | undefined, panjang = false): string {
  if (!iso) return "-";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "-";
  // selalu pakai WIB, biar server (UTC) dan browser nunjukin tanggal yang sama
  const d = new Date(t + 7 * 3_600_000);
  const b = panjang ? bulanPanjang[d.getUTCMonth()] : bulan[d.getUTCMonth()];
  return `${d.getUTCDate()} ${b} ${d.getUTCFullYear()}`;
}

export function hariSejak(iso: string | null | undefined, sekarang = new Date()): number {
  if (!iso) return Infinity;
  const d = new Date(iso);
  return Math.floor((sekarang.getTime() - d.getTime()) / 86_400_000);
}

export function relatif(iso: string | null | undefined, sekarang = new Date()): string {
  const h = hariSejak(iso, sekarang);
  if (!Number.isFinite(h)) return "belum pernah";
  if (h <= 0) return "hari ini";
  if (h === 1) return "kemarin";
  if (h < 7) return `${h} hari lalu`;
  if (h < 30) return `${Math.floor(h / 7)} minggu lalu`;
  if (h < 365) return `${Math.floor(h / 30)} bulan lalu`;
  return `${Math.floor(h / 365)} tahun lalu`;
}
