"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";

function langganHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

type Tab = { id: string; label: string; jumlah?: number; isi: ReactNode };

/** Tab yang dapat diakses keyboard (pola ARIA tabs) dan tersimpan di URL (#hash). */
export function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const hash = useSyncExternalStore(langganHash, () => window.location.hash.replace("#", ""), () => "");
  const aktif = tabs.some((t) => t.id === hash) ? hash : tabs[0].id;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function pilih(id: string, fokus = false) {
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    if (fokus) refs.current[id]?.focus();
  }

  function tombolKeyboard(e: React.KeyboardEvent, i: number) {
    let j = i;
    if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = tabs.length - 1;
    else return;
    e.preventDefault();
    pilih(tabs[j].id, true);
  }

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-4 border-b border-line bg-paper/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
        <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((t, i) => {
            const on = t.id === aktif;
            return (
              <button
                key={t.id}
                ref={(el) => { refs.current[t.id] = el; }}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => pilih(t.id)}
                onKeyDown={(e) => tombolKeyboard(e, i)}
                className={`relative inline-flex h-13 shrink-0 items-center gap-2 px-3.5 font-semibold transition-colors sm:px-4 ${
                  on ? "text-hutan" : "text-ink-2 hover:text-ink"
                }`}
              >
                {t.label}
                {t.jumlah !== undefined && (
                  <span className={`angka rounded-full px-2 py-0.5 text-xs ${on ? "bg-sawah text-forest" : "bg-surface-2 text-ink-2"}`}>{t.jumlah}</span>
                )}
                <span className={`absolute inset-x-2 bottom-0 h-[3px] rounded-t-full transition-colors ${on ? "bg-hutan" : "bg-transparent"}`} aria-hidden />
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={t.id !== aktif}
          tabIndex={0}
          className="pt-8 focus:outline-none"
        >
          {t.isi}
        </div>
      ))}
    </div>
  );
}
