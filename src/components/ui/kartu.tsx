import type { ReactNode } from "react";

export function Kartu({ children, className = "", as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" | "aside" }) {
  return <Tag className={`rounded-card border border-line bg-surface shadow-card ${className}`}>{children}</Tag>;
}

export function JudulBagian({ judul, keterangan, aksi, id }: { judul: string; keterangan?: ReactNode; aksi?: ReactNode; id?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="text-xl font-bold tracking-tight text-ink sm:text-[1.4rem]">{judul}</h2>
        {keterangan && <p className="mt-1 max-w-2xl text-ink-2">{keterangan}</p>}
      </div>
      {aksi}
    </div>
  );
}

export function Istilah({ resmi }: { resmi: string }) {
  return <span className="text-sm font-normal text-ink-3">({resmi})</span>;
}
