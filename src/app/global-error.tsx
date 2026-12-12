"use client";

/**
 * Cadangan terakhir bila kerangka situs sendiri gagal dimuat.
 * Berdiri sendiri (tanpa layout, font, atau CSS situs), jadi gayanya ditulis langsung.
 */
export default function GalatTotal({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f2f5f0", color: "#142420" }}>
        <main style={{ maxWidth: 480, margin: "0 auto", padding: "96px 20px", textAlign: "center" }}>
          <svg viewBox="0 0 32 32" width="56" height="56" aria-hidden style={{ color: "#1b4636" }}>
            <path d="M16 3.2C13 7 7 13.6 7 19.4a9 9 0 0 0 18 0C25 13.6 19 7 16 3.2Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <h1 style={{ fontSize: 28, margin: "20px 0 8px" }}>Jernih sedang ada gangguan</h1>
          <p style={{ fontSize: 18, color: "#43544d", lineHeight: 1.5 }}>
            Maaf, situs belum bisa dibuka. Periksa internet Anda, lalu coba lagi beberapa saat lagi.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 28, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={{ height: 44, padding: "0 20px", borderRadius: 999, border: 0, background: "#1b4636", color: "#fff", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
            >
              Coba lagi
            </button>
            {/* sengaja <a>: kerangka aplikasi sedang rusak, jadi perlu muat ulang penuh */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{ height: 44, padding: "0 20px", borderRadius: 999, background: "#eef3d3", color: "#1b4636", fontWeight: 600, fontSize: 16, display: "inline-flex", alignItems: "center", textDecoration: "none" }}
            >
              Ke beranda
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
