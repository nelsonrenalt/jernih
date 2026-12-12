import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Atkinson_Hyperlegible_Mono, Spectral } from "next/font/google";
import { Kepala } from "@/components/shell/kepala";
import { NavBawah } from "@/components/shell/nav-bawah";
import { Kaki } from "@/components/shell/kaki";
import { PitaBacaan } from "@/components/ui/tampilan";
import { Pintasan } from "@/components/shell/pintasan";
import { GulirHalus } from "@/components/gerak/gulir-halus";
import "lenis/dist/lenis.css";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  display: "swap",
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

// Judul: serif ramping bergaya label peta topografi lama
const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Jernih: dana desa yang bisa dilihat semua warga",
    template: "%s · Jernih",
  },
  description:
    "Pantau anggaran dan kegiatan desa, cek bukti di lapangan, dan sampaikan pertanyaan secara aman. Transparansi dana desa untuk semua warga.",
  applicationName: "Jernih",
  openGraph: {
    title: "Jernih: dana desa yang bisa dilihat semua warga",
    description: "Pantau anggaran dan kegiatan desa, cek bukti di lapangan, dan bertanya secara aman.",
    locale: "id_ID",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1b4636",
  width: "device-width",
  initialScale: 1,
};

// Skrip kecil sebelum render agar pilihan tampilan (huruf, tema, warna) tidak berkedip
const skripTampilan = `try{var d=document.documentElement,s=localStorage,t=s.getItem("jernih-tema");d.dataset.tema=t==="gelap"||(t!=="terang"&&matchMedia("(prefers-color-scheme: dark)").matches)?"gelap":"terang";["huruf","warna","kontras","jarak","tautan","gerak","angka","hemat"].forEach(function(k){var v=s.getItem("jernih-"+k);if(v&&v!=="biasa")d.dataset[k]=v});if(d.dataset.gerak!=="kurang"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("siap-gerak")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${atkinson.variable} ${atkinsonMono.variable} ${spectral.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTampilan }} />
      </head>
      <body className="min-h-dvh flex flex-col antialiased">
        <a
          href="#isi"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-ink focus:shadow-pop"
        >
          Langsung ke isi
        </a>
        <Kepala />
        <main id="isi" className="flex-1 pb-24 md:pb-0">
          {children}
        </main>
        <Kaki />
        <NavBawah />
        <PitaBacaan />
        <Pintasan />
        <GulirHalus />
      </body>
    </html>
  );
}
