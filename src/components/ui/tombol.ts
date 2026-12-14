type Varian = "utama" | "kedua" | "hantu" | "bahaya" | "terang";
type Ukuran = "sm" | "md" | "lg";

/*
  utama  = aksi paling penting (satu per bagian)
  kedua  = aksi pendamping
  hantu  = aksi ringan
  bahaya = hapus / reset data
  efek panah & kilap di globals.css (.tbl)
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

// dipakai di <button> maupun <Link>
export function tombol(v: Varian = "utama", u: Ukuran = "md", tambahan = "") {
  return `tbl inline-flex items-center justify-center rounded-full font-semibold tracking-[0.005em] transition-[background-color,box-shadow,filter,transform,color] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none ${varian[v]} ${ukuran[u]} ${tambahan}`;
}
