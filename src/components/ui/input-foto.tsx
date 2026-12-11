"use client";

import { useRef, useState } from "react";
import { Camera, X, ImagePlus, Loader2 } from "lucide-react";

/** Perkecil foto di ponsel sebelum dikirim (hemat kuota warga desa). */
async function kompres(file: File, maks = 1600, kualitas = 0.8): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 400_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const skala = Math.min(1, maks / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * skala);
    c.height = Math.round(bmp.height * skala);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", kualitas));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function InputFoto({ nama = "foto", label = "Tambahkan foto", bantuan }: { nama?: string; label?: string; bantuan?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function ganti(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setGalat(null);
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type)) {
      setGalat("Pilih berkas foto (JPG atau PNG).");
      e.target.value = "";
      return;
    }
    setProses(true);
    const kecil = await kompres(f);
    if (kecil.size > 5 * 1024 * 1024) {
      setGalat("Foto terlalu besar. Coba foto lain.");
      e.target.value = "";
      setProses(false);
      return;
    }
    const dt = new DataTransfer();
    dt.items.add(kecil);
    e.target.files = dt.files;
    setPratinjau(URL.createObjectURL(kecil));
    setProses(false);
  }

  function hapus() {
    if (input.current) input.current.value = "";
    setPratinjau(null);
  }

  return (
    <div>
      <input ref={input} id={`input-${nama}`} type="file" name={nama} accept="image/*" capture="environment" onChange={ganti} className="sr-only" />
      {pratinjau ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pratinjau} alt="Pratinjau foto yang akan dikirim" className="h-40 w-auto rounded-md border border-line object-cover" />
          <button type="button" onClick={hapus} className="absolute -right-2 -top-2 grid size-9 place-items-center rounded-full bg-ink text-paper shadow-pop" aria-label="Hapus foto">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : (
        <label
          htmlFor={`input-${nama}`}
          className="flex cursor-pointer items-center gap-3 rounded-md border-2 border-dashed border-line-strong bg-paper px-4 py-4 transition-colors hover:border-water hover:bg-water-tint"
        >
          <span className="grid size-11 place-items-center rounded-full bg-surface text-water shadow-card">
            {proses ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Camera className="size-5" aria-hidden />}
          </span>
          <span>
            <span className="flex items-center gap-1.5 font-semibold text-water"><ImagePlus className="size-4" aria-hidden />{label}</span>
            <span className="block text-sm text-ink-3">{bantuan ?? "Ambil dari kamera atau galeri. Boleh dilewati."}</span>
          </span>
        </label>
      )}
      {galat && <p role="alert" className="mt-1.5 text-sm font-semibold text-flag">{galat}</p>}
    </div>
  );
}
