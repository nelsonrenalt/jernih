"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Wallet, Hammer, MessagesSquare, ExternalLink, LogOut } from "lucide-react";
import { keluar } from "@/lib/aksi/perangkat";

const MENU = [
  { href: "/dasbor", label: "Ringkasan", ikon: LayoutDashboard },
  { href: "/dasbor/anggaran", label: "Anggaran", ikon: Wallet },
  { href: "/dasbor/kegiatan", label: "Kegiatan", ikon: Hammer },
  { href: "/dasbor/laporan", label: "Pertanyaan warga", ikon: MessagesSquare },
];

export function NavDasbor({ nama, jabatan, desa, slug }: { nama: string; jabatan: string; desa: string; slug: string }) {
  const path = usePathname();
  return (
    <aside className="md:sticky md:top-22 md:self-start">
      <div className="rounded-card border border-line bg-surface p-4 shadow-card">
        <p className="label-peta text-contour-ink">Desa {desa}</p>
        <p className="mt-1 font-bold">{nama}</p>
        <p className="text-sm text-ink-2">{jabatan}</p>
      </div>
      <nav aria-label="Menu dasbor" className="mt-3">
        <ul className="flex gap-1 overflow-x-auto md:flex-col [scrollbar-width:none]">
          {MENU.map((m) => {
            const on = m.href === "/dasbor" ? path === "/dasbor" : path.startsWith(m.href);
            const Ikon = m.ikon;
            return (
              <li key={m.href} className="shrink-0">
                <Link
                  href={m.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-11 items-center gap-2.5 rounded-md px-3 font-semibold transition-colors ${on ? "bg-hutan text-on-hutan" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}
                >
                  <Ikon className="size-4.5" aria-hidden /> {m.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-3 hidden space-y-1 border-t border-line pt-3 md:block">
        <Link href={`/desa/${slug}`} className="flex h-10 items-center gap-2.5 rounded-md px-3 text-sm font-semibold text-water hover:bg-water-tint">
          <ExternalLink className="size-4" aria-hidden /> Lihat halaman publik
        </Link>
        <form action={keluar}>
          <button type="submit" className="flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-sm font-semibold text-ink-2 hover:bg-surface-2">
            <LogOut className="size-4" aria-hidden /> Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
