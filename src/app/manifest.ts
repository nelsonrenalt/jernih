import type { MetadataRoute } from "next";

/** Agar Jernih bisa dipasang di layar utama HP seperti aplikasi. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jernih: Transparansi Dana Desa",
    short_name: "Jernih",
    description: "Lihat ke mana dana desa dipakai, cek buktinya, dan bertanya tanpa takut.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f5f0",
    theme_color: "#1b4636",
    lang: "id",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
