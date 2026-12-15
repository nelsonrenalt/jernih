"use client";

import { useState, type FormEvent } from "react";

type Aturan = (f: FormData) => Record<string, string | null>;

// validasi formulir sebelum dikirim ke server: pesan muncul di bawah kolomnya masing-masing
export function useGalatForm(aturan: Aturan, awalan = "") {
  const [galat, setGalat] = useState<Record<string, string>>({});
  const hitung = (f: FormData) => Object.fromEntries(Object.entries(aturan(f)).filter((x): x is [string, string] => !!x[1]));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // tombol dengan formNoValidate (mis. "tandai sedang dicek") nggak perlu dicek
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    if (submitter?.hasAttribute("formnovalidate")) return;
    const g = hitung(new FormData(e.currentTarget));
    setGalat(g);
    const pertama = Object.keys(g)[0];
    if (pertama) {
      e.preventDefault();
      (e.currentTarget.elements.namedItem(pertama) as HTMLElement | null)?.focus();
    }
  }

  // dipasang di tiap kolom: tanda merah + cek ulang saat diketik / ditinggalkan
  function kolom(nama: string) {
    return {
      "aria-invalid": !!galat[nama],
      "aria-describedby": `galat-${awalan}${nama}`,
      onBlur: (e: { currentTarget: HTMLElement }) => {
        const f = (e.currentTarget as HTMLInputElement).form;
        if (!f || !(e.currentTarget as HTMLInputElement).value) return;
        const g = hitung(new FormData(f));
        setGalat((x) => { const y = { ...x }; if (g[nama]) y[nama] = g[nama]; else delete y[nama]; return y; });
      },
      onInput: (e: { currentTarget: HTMLElement }) => {
        if (!galat[nama]) return;
        const f = (e.currentTarget as HTMLInputElement).form;
        const g = f ? hitung(new FormData(f)) : {};
        setGalat((x) => { const y = { ...x }; if (g[nama]) y[nama] = g[nama]; else delete y[nama]; return y; });
      },
    };
  }

  function pesan(nama: string) {
    if (!galat[nama]) return null;
    return <p id={`galat-${awalan}${nama}`} role="alert" className="mt-1 text-sm font-semibold text-flag">{galat[nama]}</p>;
  }

  return { galat, onSubmit, kolom, pesan };
}
