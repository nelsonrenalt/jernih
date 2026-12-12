"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { RotateCcw, WifiOff } from "lucide-react";
import { tombol } from "@/components/ui/tombol";
import { LayarGalat } from "@/components/galat/layar-galat";

const langganOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

/**
 * Halaman gangguan: membedakan "internet putus" dari "gangguan di Jernih",
 * memberi langkah yang jelas, dan mencoba lagi sendiri begitu internet kembali.
 */
export default function Galat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const online = useSyncExternalStore(langganOnline, () => navigator.onLine, () => true);

  useEffect(() => {
    console.error(error);
  }, [error]);

  // begitu sinyal kembali, muat ulang bagian yang gagal tanpa perlu menekan apa pun
  useEffect(() => {
    const pulih = () => reset();
    window.addEventListener("online", pulih);
    return () => window.removeEventListener("online", pulih);
  }, [reset]);

  return (
    <LayarGalat
      label={online ? "Gangguan sementara" : "Tidak ada internet"}
      judul={online ? "Halaman ini belum bisa ditampilkan" : "Sambungan internet terputus"}
      aksi={
        <>
          <button type="button" onClick={reset} className={tombol("utama", "md")}>
            <RotateCcw className="size-4" aria-hidden /> Coba lagi
          </button>
          <Link href="/" className={tombol("kedua", "md")}>
            Ke beranda
          </Link>
        </>
      }
      catatan={
        error.digest ? (
          <>
            Jika masalah berlanjut, sebutkan kode ini saat melapor: <span className="angka font-semibold text-ink-2">{error.digest}</span>
          </>
        ) : undefined
      }
    >
      {online ? (
        <p>Data Anda aman dan tidak ada yang hilang. Biasanya ini hanya sebentar. Tekan Coba lagi, atau kembali ke beranda.</p>
      ) : (
        <p className="inline-flex flex-col items-center gap-2">
          <WifiOff className="size-6 text-contour-ink" aria-hidden />
          Periksa paket data atau Wi-Fi Anda. Halaman akan dimuat ulang sendiri begitu internet tersambung lagi.
        </p>
      )}
    </LayarGalat>
  );
}
