/** Penanda lokasi kegiatan: titik bulat berbingkai putih, sama dengan penanda di peta. */
export function TitikLokasi({ warna = "var(--water)", className = "size-4" }: { warna?: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9.5" fill={warna} stroke="#fff" strokeWidth="2.5" />
    </svg>
  );
}
