"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square } from "lucide-react";

type Pengenal = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};
type KelasPengenal = new () => Pengenal;

function kelasPengenal(): KelasPengenal | undefined {
  const w = window as unknown as { SpeechRecognition?: KelasPengenal; webkitSpeechRecognition?: KelasPengenal };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
const tanpaLangganan = () => () => {};

/**
 * Ketik dengan suara: warga yang kesulitan mengetik (gangguan motorik,
 * penglihatan lemah, atau belum lancar menulis) cukup berbicara.
 */
export function TombolDikte({ onTeks }: { onTeks: (teks: string) => void }) {
  const didukung = useSyncExternalStore(tanpaLangganan, () => !!kelasPengenal(), () => false);
  const [dengar, setDengar] = useState(false);
  const [pesan, setPesan] = useState("");
  const ref = useRef<Pengenal | null>(null);

  if (!didukung) return null;

  function mulai() {
    const K = kelasPengenal();
    if (!K) return;
    const r = new K();
    r.lang = "id-ID";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      let teks = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) teks += e.results[i][0].transcript;
      if (teks.trim()) onTeks(teks.trim());
    };
    r.onerror = (e) => setPesan(e.error === "not-allowed" ? "Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser." : "Suara belum tertangkap. Coba lagi.");
    r.onend = () => setDengar(false);
    ref.current = r;
    setPesan("");
    setDengar(true);
    r.start();
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => (dengar ? ref.current?.stop() : mulai())}
        aria-pressed={dengar}
        className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors ${
          dengar ? "border-flag bg-flag-tint text-flag" : "border-line-strong bg-surface text-water hover:border-water hover:bg-water-tint"
        }`}
      >
        {dengar ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
        {dengar ? "Selesai bicara" : "Ketik dengan suara"}
      </button>
      <p role="status" className="mt-1 text-sm text-ink-3">
        {dengar ? "Silakan bicara. Tulisan akan muncul di kotak cerita." : pesan}
      </p>
    </div>
  );
}
