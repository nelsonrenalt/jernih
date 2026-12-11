"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const tanpaLangganan = () => () => {};
import { Volume2, Square } from "lucide-react";

/** Membacakan ringkasan dengan suara (Web Speech API), untuk warga yang kesulitan membaca. */
export function Bacakan({ teks, label = "Bacakan" }: { teks: string; label?: string }) {
  const didukung = useSyncExternalStore(tanpaLangganan, () => "speechSynthesis" in window, () => false);
  const [bicara, setBicara] = useState(false);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!didukung) return null;

  function mulai() {
    const s = window.speechSynthesis;
    if (bicara) {
      s.cancel();
      setBicara(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = "id-ID";
    u.rate = 0.95;
    const suara = s.getVoices().find((v) => v.lang?.toLowerCase().startsWith("id"));
    if (suara) u.voice = suara;
    u.onend = () => setBicara(false);
    u.onerror = () => setBicara(false);
    s.cancel();
    s.speak(u);
    setBicara(true);
  }

  return (
    <button
      type="button"
      onClick={mulai}
      aria-pressed={bicara}
      className="inline-flex h-10 items-center gap-2 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-water transition-colors hover:bg-water-tint"
    >
      {bicara ? <Square className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
      {bicara ? "Berhenti" : label}
    </button>
  );
}
