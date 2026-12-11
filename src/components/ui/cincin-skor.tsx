import type { Skor } from "@/lib/skor";

type Props = {
  skor: number;
  predikat: Skor["predikat"];
  ukuran?: "kecil" | "sedang" | "besar";
  className?: string;
};

const WARNA: Record<Skor["predikat"], string> = {
  Jernih: "var(--ok)",
  "Cukup jernih": "var(--water)",
  Keruh: "var(--warn)",
};

function cincin(r: number, fase: number) {
  const titik: string[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.05 * Math.sin(3 * t + fase) + 0.025 * Math.sin(5 * t + fase * 1.7));
    titik.push(`${(50 + rr * Math.cos(t)).toFixed(2)},${(50 + rr * Math.sin(t)).toFixed(2)}`);
  }
  return `M${titik.join("L")}Z`;
}

const RING = [22, 28, 34, 40, 46].map((r, i) => ({ r, d: cincin(r, i * 1.3 + 0.4) }));

/**
 * Skor sebagai garis kontur: setiap 20 poin "menaikkan" satu garis,
 * seperti bukit yang makin tinggi di peta topografi.
 */
export function CincinSkor({ skor, predikat, ukuran = "sedang", className = "" }: Props) {
  const terisi = Math.max(1, Math.ceil(skor / 20));
  const warna = WARNA[predikat];
  const px = ukuran === "kecil" ? 56 : ukuran === "besar" ? 148 : 96;
  const teks = ukuran === "kecil" ? "text-base" : ukuran === "besar" ? "text-4xl" : "text-2xl";

  return (
    <div
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: px, height: px }}
      role="img"
      aria-label={`Skor keterbukaan ${skor} dari 100, predikat ${predikat}`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        {RING.map((g, i) => {
          const dariLuar = RING.length - 1 - i; // ring terluar = garis pertama yang terisi
          const aktif = dariLuar < terisi;
          return (
            <path
              key={g.r}
              d={g.d}
              fill={aktif && i === RING.length - terisi ? warna : "none"}
              fillOpacity={0.09}
              stroke={aktif ? warna : "var(--line-strong)"}
              strokeWidth={aktif ? 2.2 : 1.2}
              strokeDasharray={aktif ? undefined : "2 3"}
            />
          );
        })}
        {/* lingkaran polos di tengah agar angka tidak tertimpa garis kontur */}
        <circle cx="50" cy="50" r="17.5" fill="var(--surface)" />
      </svg>
      <span className={`relative font-bold angka leading-none ${teks}`} style={{ color: "var(--ink)" }}>
        {skor}
      </span>
    </div>
  );
}

export function warnaPredikat(p: Skor["predikat"]) {
  return WARNA[p];
}
