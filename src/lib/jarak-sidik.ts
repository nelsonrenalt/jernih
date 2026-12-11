/** Jumlah bit berbeda antara dua sidik foto (0 = identik, 64 = sama sekali beda). */
export function jarakSidik(a: string, b: string): number {
  let x = BigInt("0x" + a) ^ BigInt("0x" + b);
  let n = 0;
  while (x) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}
