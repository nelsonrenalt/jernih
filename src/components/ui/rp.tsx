import { rupiah, rupiahRingkas } from "@/lib/format";

/**
 * Rupiah ringkas / lengkap sesuai menu Tampilan. Dua-duanya dirender,
 * css yang milih, jadi halamannya tetap bisa di-cache.
 */
export function Rp({ nilai }: { nilai: number }) {
  return (
    <>
      <span className="rp-ringkas">{rupiahRingkas(nilai)}</span>
      <span className="rp-lengkap">{rupiah(nilai)}</span>
    </>
  );
}
