import { Landmark, Layers, Hammer, Camera } from "lucide-react";

const LAPISAN = [
  { kedalaman: "Permukaan", judul: "Desa", teks: "Total uang masuk, sudah dipakai berapa, dan skor keterbukaan desa.", ikon: Landmark },
  { kedalaman: "Lapisan 2", judul: "Bidang", teks: "Uang dibagi untuk pemerintahan, pembangunan, kemasyarakatan, pemberdayaan, dan bantuan darurat.", ikon: Layers },
  { kedalaman: "Lapisan 3", judul: "Kegiatan", teks: "Setiap proyek: lokasi di peta, volume, anggaran, pelaksana, dan target selesai.", ikon: Hammer },
  { kedalaman: "Dasar", judul: "Bukti", teks: "Foto perkembangan dari desa, pengecekan warga di lokasi, dan bendera merah otomatis.", ikon: Camera },
];

/** Profil kedalaman: alur menelusuri anggaran digambar seperti penampang batimetri. */
export function ProfilKedalaman() {
  return (
    <ol className="relative mt-10 grid gap-0 md:grid-cols-4">
      {/* garis dasar laut yang menurun */}
      <svg
        className="pointer-events-none absolute left-0 top-[22px] hidden h-[110px] w-full md:block"
        viewBox="0 0 1000 110"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 4 C120 4 170 10 250 30 S420 46 500 58 S680 74 750 86 S900 104 1000 106" fill="none" stroke="var(--contour)" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
      </svg>
      {LAPISAN.map((l, i) => {
        const Ikon = l.ikon;
        return (
          <li key={l.judul} className="relative flex gap-4 pb-8 md:block md:pb-0 md:pr-6" style={{ ["--turun" as string]: `${i * 26}px` }}>
            {/* garis vertikal untuk ponsel */}
            {i < LAPISAN.length - 1 && <span className="absolute left-[21px] top-12 h-[calc(100%-3rem)] w-px border-l-2 border-dashed border-contour/60 md:hidden" aria-hidden />}
            <span
              className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 border-surface text-white shadow-card md:translate-y-[var(--turun)]"
              style={{ background: `color-mix(in oklab, var(--water) ${40 + i * 20}%, var(--forest))` }}
            >
              <Ikon className="size-5" aria-hidden />
            </span>
            <div className="md:mt-[calc(var(--turun)+1.25rem)]">
              <p className="label-peta text-contour-ink">{l.kedalaman}</p>
              <h3 className="mt-1 text-lg font-bold">{l.judul}</h3>
              <p className="mt-1 text-ink-2">{l.teks}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
