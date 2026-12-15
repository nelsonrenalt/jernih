"use client";

import { useActionState, useState } from "react";
import { Loader2, Send, Clock3 } from "lucide-react";
import { tanggapiLaporan, tandaiDiproses } from "@/lib/aksi/perangkat";
import type { Laporan, Tanggapan } from "@/lib/types";
import { KATEGORI_LAPORAN } from "@/lib/istilah";
import { hariSejak, relatif } from "@/lib/format";
import { LencanaStatusLaporan } from "@/components/ui/lencana";
import { tombol } from "@/components/ui/tombol";
import { useGalatForm } from "@/components/ui/galat-form";
import { cekPanjang } from "@/lib/validasi";

type L = Laporan & { tanggapan: Tanggapan[] };

export function KelolaLaporan({ laporan }: { laporan: L[] }) {
  const [filter, setFilter] = useState<"menunggu" | "semua">("menunggu");
  const tampil = filter === "menunggu" ? laporan.filter((l) => !l.ditanggapi_at) : laporan;
  return (
    <div className="mt-6">
      <div role="group" aria-label="Saring" className="inline-flex rounded-md border border-line-strong bg-surface p-1">
        {([["menunggu", `Belum dijawab (${laporan.filter((l) => !l.ditanggapi_at).length})`], ["semua", `Semua (${laporan.length})`]] as const).map(([v, label]) => (
          <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className={`h-10 rounded px-4 text-sm font-semibold ${filter === v ? "bg-hutan text-on-hutan" : "text-ink-2 hover:bg-surface-2"}`}>{label}</button>
        ))}
      </div>
      {tampil.length === 0 ? (
        <p className="mt-4 rounded-card border border-ok/30 bg-ok-tint p-5 font-semibold text-ok">Tidak ada pertanyaan yang menunggu. Terima kasih sudah cepat menjawab!</p>
      ) : (
        <ul className="mt-4 space-y-4">{tampil.map((l) => <ItemLaporan key={l.id} l={l} />)}</ul>
      )}
    </div>
  );
}

function ItemLaporan({ l }: { l: L }) {
  const [hasil, aksi, sedang] = useActionState(tanggapiLaporan, null);
  const v = useGalatForm((f) => ({ isi: cekPanjang(String(f.get("isi")), 15, "Jawaban", 1500) }), `${l.id}-`);
  const lama = hariSejak(l.created_at);
  return (
    <li className={`rounded-card border bg-surface p-4 shadow-card sm:p-5 ${!l.ditanggapi_at && lama > 7 ? "border-warn/40" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <LencanaStatusLaporan status={l.status} />
        <span className="text-sm text-ink-3">{KATEGORI_LAPORAN[l.kategori].label} · {l.kode} · {relatif(l.created_at)}</span>
        {!l.ditanggapi_at && lama > 7 && <span className="text-sm font-semibold text-warn">Lewat batas 7 hari</span>}
      </div>
      <h3 className="mt-2 text-lg font-bold">{l.judul}</h3>
      <p className="mt-1 text-ink-2">{l.isi}</p>
      <p className="mt-1 text-sm text-ink-3">Dari: {l.anonim ? "Warga (tanpa nama)" : l.nama_tampil}</p>
      {l.tanggapan.map((t) => (
        <p key={t.id} className="mt-3 rounded-md bg-ok-tint/70 p-3 text-sm"><strong className="text-ok">{t.oleh}:</strong> {t.isi}</p>
      ))}
      {hasil?.ok ? (
        <p role="status" className="mt-3 font-semibold text-ok">{hasil.pesan}</p>
      ) : (
        <form action={aksi} noValidate onSubmit={v.onSubmit} className="mt-4 space-y-3">
          <input type="hidden" name="laporan" value={l.id} />
          <label htmlFor={`j-${l.id}`} className="font-semibold">{l.tanggapan.length ? "Tambah jawaban" : "Jawaban Anda"}</label>
          <textarea id={`j-${l.id}`} name="isi" rows={3} required minLength={15} {...v.kolom("isi")} placeholder="Jelaskan dengan bahasa sederhana. Sertakan langkah yang akan atau sudah dilakukan." className="w-full rounded-md border border-line-strong px-3 py-2.5 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag" />
          {v.pesan("isi")}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="selesai" value="ya" className="size-4 accent-[var(--hutan)]" /> Tandai masalah sudah selesai</label>
          {hasil && !hasil.ok && <p role="alert" className="font-semibold text-flag">{hasil.pesan}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={sedang} className={tombol("utama", "md")}>{sedang ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} Kirim jawaban</button>
            {l.status === "diterima" && (
              <button type="submit" formAction={tandaiDiproses} formNoValidate className={tombol("kedua", "md")}><Clock3 className="size-4" aria-hidden /> Tandai sedang dicek</button>
            )}
          </div>
        </form>
      )}
    </li>
  );
}
