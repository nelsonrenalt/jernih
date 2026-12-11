/** Radius (meter) agar pengecekan warga dianggap dilakukan di lokasi kegiatan. */
export const RADIUS_LOKASI = 300;

/** Jarak dua titik di permukaan bumi (rumus haversine), dalam meter. */
export function jarakMeter(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = (x: number) => (x * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lng2 - lng1) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a));
}
