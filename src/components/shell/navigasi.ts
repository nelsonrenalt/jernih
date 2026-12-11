import { House, MapPinned, MessageSquareWarning, SearchCheck, Info } from "lucide-react";

export const MENU = [
  { href: "/", label: "Beranda", ikon: House },
  { href: "/desa", label: "Cari Desa", ikon: MapPinned },
  { href: "/lapor", label: "Lapor", ikon: MessageSquareWarning },
  { href: "/lacak", label: "Lacak", ikon: SearchCheck },
  { href: "/tentang", label: "Tentang", ikon: Info },
] as const;

export function aktif(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/desa") return pathname.startsWith("/desa") || pathname.startsWith("/kegiatan");
  return pathname.startsWith(href);
}
