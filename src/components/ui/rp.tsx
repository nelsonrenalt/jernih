import { rupiah, rupiahRingkas } from "@/lib/format";

/**
 * Nilai rupiah yang mengikuti pilihan "Penulisan rupiah" di menu Tampilan.
 * Kedua bentuk ikut dirender, lalu CSS menampilkan salah satunya
 * (html[data-angka="lengkap"]). Dengan begitu halaman tetap bisa di-cache
 * tanpa server perlu tahu pilihan tiap warga.
 */
export function Rp({ nilai }: { nilai: number }) {
  return (
    <>
      <span className="rp-ringkas">{rupiahRingkas(nilai)}</span>
      <span className="rp-lengkap">{rupiah(nilai)}</span>
    </>
  );
}
