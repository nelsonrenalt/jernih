"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn } from "lucide-react";
import { TandaJernih } from "@/components/logo";
import { PanelAksesibilitas, PanelTampilan, TombolTema } from "@/components/ui/tampilan";
import { MENU, aktif } from "./navigasi";

export function Kepala() {
  const pathname = usePathname();
  const diDasbor = pathname.startsWith("/dasbor");

  return (
    <header className="butir sticky top-0 z-40 bg-forest text-forest-ink shadow-[0_1px_0_rgb(0_0_0/0.15)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md py-1 pr-2" aria-label="Jernih, ke beranda">
          <TandaJernih className="size-8 text-sawah" title="" />
          <span className="text-xl font-bold tracking-tight">Jernih</span>
        </Link>

        <nav aria-label="Menu utama" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {MENU.map((m) => {
              const on = aktif(pathname, m.href);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    aria-current={on ? "page" : undefined}
                    className={`relative inline-flex h-10 items-center rounded-full px-3.5 text-[0.95rem] font-semibold transition-colors duration-200 ${
                      on ? "bg-forest-2 text-white" : "text-forest-ink-2 hover:bg-forest-2/60 hover:text-white"
                    }`}
                  >
                    {on && <span className="mr-2 size-1.5 rounded-full bg-sawah" aria-hidden />}
                    {m.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <TombolTema />
          <PanelTampilan />
          <PanelAksesibilitas />
          <Link
            href={diDasbor ? "/dasbor" : "/masuk"}
            className="tbl tbl-kedua inline-flex h-10 items-center gap-2 rounded-full bg-sawah px-3.5 text-sm font-semibold text-forest transition-[filter,transform] duration-200 hover:brightness-105 active:scale-[0.97]"
          >
            <LogIn className="size-4" aria-hidden />
            <span className="hidden sm:inline">{diDasbor ? "Dasbor Desa" : "Masuk Perangkat Desa"}</span>
            <span className="sm:hidden">Masuk</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
