type Varian = "utama" | "kedua" | "hantu" | "bahaya" | "terang";
type Ukuran = "sm" | "md" | "lg";

/*
 * Bahasa tombol Jernih: pill hijau hutan dengan kancing panah lime (sawah).
 * - utama  : aksi terpenting di layar (satu per area). Hutan pekat, teks putih.
 * - kedua  : aksi pendamping. Isi lime lembut tanpa garis tepi.
 * - hantu  : aksi ringan di dalam daftar/kepala bagian.
 * - bahaya : hanya untuk aksi yang menghapus/mengembalikan data.
 * Efek kilau & panah diatur di globals.css (.tbl), dan ikut "Matikan animasi".
 */
const varian: Record<Varian, string> = {
  utama: "tbl-utama bg-hutan text-on-hutan hover:brightness-110",
  kedua: "tbl-kedua bg-sawah-tint text-hutan ring-1 ring-inset ring-hutan/10 hover:bg-sawah/45 hover:ring-hutan/25",
  hantu: "text-hutan hover:bg-sawah-tint",
  bahaya: "bg-flag text-on-flag hover:brightness-95",
  terang: "tbl-kedua bg-sawah text-forest hover:brightness-105",
};

const ukuran: Record<Ukuran, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-[0.95rem] gap-2",
  lg: "h-13 px-7 text-base gap-2.5",
};

/** Kelas tombol yang sama untuk <button> dan <Link>, agar semua aksi terlihat konsisten. */
export function tombol(v: Varian = "utama", u: Ukuran = "md", tambahan = "") {
  return `tbl inline-flex items-center justify-center rounded-full font-semibold tracking-[0.005em] transition-[background-color,box-shadow,filter,transform,color] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none ${varian[v]} ${ukuran[u]} ${tambahan}`;
}
