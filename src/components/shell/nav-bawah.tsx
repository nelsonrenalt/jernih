"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, aktif } from "./navigasi";

/** Navigasi bawah untuk ponsel: 4 tujuan utama, ikon + teks. */
export function NavBawah() {
  const pathname = usePathname();
  if (pathname.startsWith("/dasbor")) return null;
  const item = MENU.slice(0, 4);
  return (
    <nav
      aria-label="Menu bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-4">
        {item.map((m) => {
          const on = aktif(pathname, m.href);
          const Ikon = m.ikon;
          return (
            <li key={m.href}>
              <Link
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.78rem] font-semibold transition-colors ${
                  on ? "text-hutan" : "text-ink-3 hover:text-ink"
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${on ? "bg-sawah text-forest" : ""}`}>
                  <Ikon className="size-5" aria-hidden strokeWidth={on ? 2.4 : 2} />
                </span>
                {m.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
