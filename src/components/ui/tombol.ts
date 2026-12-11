type Varian = "utama" | "kedua" | "hantu" | "bahaya" | "terang";
type Ukuran = "sm" | "md" | "lg";

const varian: Record<Varian, string> = {
  utama: "bg-water text-on-water hover:bg-water-hover shadow-[0_1px_0_rgb(0_0_0/0.08)]",
  kedua: "bg-surface text-water border border-line-strong hover:border-water hover:bg-water-tint",
  hantu: "text-water hover:bg-water-tint",
  bahaya: "bg-flag text-on-flag hover:brightness-95",
  terang: "bg-sawah text-forest hover:brightness-95",
};

const ukuran: Record<Ukuran, string> = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-[0.95rem] gap-2",
  lg: "h-13 px-6 text-base gap-2.5",
};

/** Kelas tombol yang sama untuk <button> dan <Link>, agar semua aksi terlihat konsisten. */
export function tombol(v: Varian = "utama", u: Ukuran = "md", tambahan = "") {
  return `inline-flex items-center justify-center rounded-md font-semibold transition-[background-color,border-color,filter,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none ${varian[v]} ${ukuran[u]} ${tambahan}`;
}
