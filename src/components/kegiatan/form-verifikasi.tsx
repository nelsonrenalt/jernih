"use client";

import { useActionState, useState } from "react";
import { CircleCheck, CircleAlert, SearchX, Loader2, PartyPopper, MapPin } from "lucide-react";
import { jarakMeter, RADIUS_LOKASI } from "@/lib/jarak";
import { kirimVerifikasi } from "@/lib/aksi/publik";
import { PENILAIAN } from "@/lib/istilah";
import type { Penilaian } from "@/lib/types";
import { InputFoto } from "@/components/ui/input-foto";
import { tombol } from "@/components/ui/tombol";
import { cekPanjang } from "@/lib/validasi";

// kalau hasilnya "belum sesuai" / "tidak ditemukan", warga wajib cerita singkat biar desa bisa menindaklanjuti
const cekCatatan = (p: Penilaian | null, s: string) => (p && p !== "sesuai" ? cekPanjang(s, 10, "Cerita singkat", 500) : null);

export const IKON: Record<Penilaian, typeof CircleCheck> = { sesuai: CircleCheck, belum_sesuai: CircleAlert, tidak_ditemukan: SearchX };
export const WARNA: Record<Penilaian, string> = {
  sesuai: "peer-checked:border-ok peer-checked:bg-ok-tint [&_svg]:text-ok",
  belum_sesuai: "peer-checked:border-warn peer-checked:bg-warn-tint [&_svg]:text-warn",
  tidak_ditemukan: "peer-checked:border-flag peer-checked:bg-flag-tint [&_svg]:text-flag",
};

type Gps = { status: "mencari" } | { status: "galat"; pesan: string } | { status: "ada"; lat: number; lng: number; akurasi: number; jarak: number | null };

function formatJarak(m: number) {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;
}

export function FormVerifikasi({ kegiatanId, lat, lng }: { kegiatanId: string; lat?: number | null; lng?: number | null }) {
  const [hasil, aksi, sedang] = useActionState(kirimVerifikasi, null);
  const [pilihan, setPilihan] = useState<Penilaian | null>(null);
  const [gps, setGps] = useState<Gps | null>(null);
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);

  function cariLokasi() {
    if (!("geolocation" in navigator)) return setGps({ status: "galat", pesan: "HP ini tidak mendukung lokasi. Hasil tetap bisa dikirim." });
    setGps({ status: "mencari" });
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const { latitude, longitude, accuracy } = p.coords;
        setGps({ status: "ada", lat: latitude, lng: longitude, akurasi: accuracy, jarak: lat != null && lng != null ? jarakMeter(latitude, longitude, lat, lng) : null });
      },
      (e) =>
        setGps({
          status: "galat",
          pesan: e.code === e.PERMISSION_DENIED ? "Izin lokasi tidak diberikan. Tidak apa-apa, hasil tetap bisa dikirim." : "Lokasi belum ditemukan. Coba di tempat terbuka, atau kirim tanpa lokasi.",
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }
  const dekat = gps?.status === "ada" && gps.jarak !== null && gps.jarak <= RADIUS_LOKASI && gps.akurasi <= 150;

  if (hasil?.ok) {
    return (
      <div className="rounded-card border border-ok/30 bg-ok-tint p-5 text-center" role="status">
        <PartyPopper className="mx-auto size-8 text-ok" aria-hidden />
        <p className="mt-2 text-lg font-bold text-ok">{hasil.pesan}</p>
        <p className="mt-1 text-ink-2">Penilaian Anda ikut menentukan skor keterbukaan desa. Anda bisa mengubahnya kapan saja dari perangkat ini.</p>
      </div>
    );
  }

  return (
    <form
      action={aksi}
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        const g = cekCatatan(pilihan, catatan);
        setGalat(g);
        if (g) { e.preventDefault(); document.getElementById("catatan")?.focus(); }
      }}
    >
      <input type="hidden" name="kegiatan" value={kegiatanId} />
      <input type="text" name="situs" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset>
        <legend className="font-semibold">Apa yang Anda lihat di lokasi?</legend>
        <div className="mt-3 grid gap-2">
          {(Object.keys(PENILAIAN) as Penilaian[]).map((p) => {
            const Ikon = IKON[p];
            return (
              <label key={p} className="relative block cursor-pointer">
                <input type="radio" name="penilaian" value={p} className="peer sr-only" onChange={() => { setPilihan(p); setGalat(null); }} required />
                <span className={`flex h-full flex-col gap-0.5 rounded-md border-2 border-line bg-surface px-3.5 py-3 transition-colors hover:border-line-strong peer-focus-visible:ring-3 peer-focus-visible:ring-water/40 ${WARNA[p]}`}>
                  <span className="flex items-center gap-2 font-bold"><Ikon className="size-5" aria-hidden />{PENILAIAN[p].label}</span>
                  <span className="text-sm text-ink-2">{PENILAIAN[p].jelas}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {pilihan && (
        <div className="muncul space-y-4">
          <div>
            <label htmlFor="catatan" className="font-semibold">
              Ceritakan singkat {pilihan === "sesuai" && <span className="text-sm font-normal text-ink-3">(boleh dikosongkan)</span>}
            </label>
            <textarea
              id="catatan"
              name="catatan"
              maxLength={500}
              rows={3}
              value={catatan}
              required={pilihan !== "sesuai"}
              onChange={(e) => { setCatatan(e.target.value); if (galat) setGalat(cekCatatan(pilihan, e.target.value)); }}
              onBlur={() => catatan && setGalat(cekCatatan(pilihan, catatan))}
              aria-invalid={!!galat}
              aria-describedby="galat-catatan"
              placeholder={pilihan === "sesuai" ? "Contoh: Jalan sudah dicor dan bisa dilewati motor." : "Contoh: Panjang cor baru sekitar 150 meter, tidak sampai ujung."}
              className="mt-1.5 w-full rounded-md border border-line-strong bg-surface px-3.5 py-3 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag"
            />
            {galat && <p id="galat-catatan" role="alert" className="mt-1 text-sm font-semibold text-flag">{galat}</p>}
          </div>
          {lat != null && lng != null && (
            <div className="rounded-md border border-line bg-paper p-3.5">
              {gps?.status === "ada" && (
                <>
                  <input type="hidden" name="lat" value={gps.lat} />
                  <input type="hidden" name="lng" value={gps.lng} />
                  <input type="hidden" name="akurasi" value={Math.round(gps.akurasi)} />
                </>
              )}
              {gps?.status === "ada" && gps.jarak !== null ? (
                <p role="status" className={`flex gap-2 font-semibold ${dekat ? "text-ok" : "text-warn"}`}>
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {dekat
                    ? `Anda sekitar ${formatJarak(gps.jarak)} dari titik kegiatan. Pengecekan diberi tanda "dicek di lokasi".`
                    : `Anda sekitar ${formatJarak(gps.jarak)} dari titik kegiatan, jadi tanda "dicek di lokasi" tidak diberikan. Hasil tetap bisa dikirim.`}
                </p>
              ) : (
                <button type="button" onClick={cariLokasi} disabled={gps?.status === "mencari"} className={tombol("kedua", "sm")}>
                  {gps?.status === "mencari" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
                  {gps?.status === "mencari" ? "Mencari lokasi…" : "Saya sedang di lokasi"}
                </button>
              )}
              {gps?.status === "galat" && <p role="status" className="mt-2 text-sm text-ink-2">{gps.pesan}</p>}
              <p className="mt-2 text-sm text-ink-3">Boleh dilewati. Lokasi HP hanya dipakai untuk menghitung jarak dan tidak disimpan.</p>
            </div>
          )}
          <InputFoto label="Lampirkan foto lokasi" bantuan="Foto membuat pengecekan Anda lebih dipercaya. Boleh dilewati." />
          {hasil && !hasil.ok && <p role="alert" className="rounded-md bg-flag-tint px-3.5 py-2.5 font-semibold text-flag">{hasil.pesan}</p>}
          <button type="submit" disabled={sedang} className={tombol("utama", "lg", "w-full sm:w-auto")}>
            {sedang ? <><Loader2 className="size-5 animate-spin" aria-hidden /> Menyimpan…</> : "Kirim hasil pengecekan"}
          </button>
          <p className="text-sm text-ink-3">Tanpa nama. Satu perangkat hanya dihitung satu kali untuk setiap kegiatan.</p>
        </div>
      )}
    </form>
  );
}
