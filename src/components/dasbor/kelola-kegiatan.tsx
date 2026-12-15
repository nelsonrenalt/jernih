"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Plus, Loader2, Flag, ExternalLink, Camera, X, Sparkles, QrCode } from "lucide-react";
import { tambahKabar, tambahKegiatan } from "@/lib/aksi/perangkat";
import type { KegiatanLengkap } from "@/lib/data";
import { BIDANG, JENIS_STANDAR } from "@/lib/istilah";
import { relatif, rupiahRingkas, persen } from "@/lib/format";
import { LencanaStatusKegiatan } from "@/components/ui/lencana";
import { InputFoto } from "@/components/ui/input-foto";
import { useGalatForm } from "@/components/ui/galat-form";
import { cekPanjang, cekRupiah, cekTanggalNanti } from "@/lib/validasi";
import { tombol } from "@/components/ui/tombol";

const kelasInput = "mt-1.5 h-11 w-full rounded-md border border-line-strong bg-surface px-3 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag";

export function KelolaKegiatan({ kegiatan }: { kegiatan: KegiatanLengkap[] }) {
  const [buka, setBuka] = useState<string | null>(null);
  const [baru, setBaru] = useState(false);

  return (
    <div className="mt-6 space-y-4">
      {baru ? <FormKegiatanBaru tutup={() => setBaru(false)} /> : (
        <button type="button" onClick={() => setBaru(true)} className={tombol("kedua", "md")}><Plus className="size-4" aria-hidden /> Tambah kegiatan baru</button>
      )}
      <ul className="space-y-3">
        {kegiatan.map((k) => (
          <li key={k.id} className={`rounded-card border bg-surface shadow-card ${k.bendera.length ? "border-flag/30" : "border-line"}`}>
            <div className="flex flex-wrap items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <LencanaStatusKegiatan status={k.status} />
                  <span className="text-sm text-ink-3">{BIDANG[k.bidang].singkat} · kabar terakhir {relatif(k.kabarTerakhir ?? k.updated_at)}</span>
                </div>
                <p className="mt-1.5 font-bold">{k.nama}</p>
                <p className="angka text-sm text-ink-2">Kemajuan {k.progres}% · dana keluar {persen(k.dana_cair, k.anggaran)}% dari {rupiahRingkas(k.anggaran)}</p>
                {k.pola && k.pola.tingkat !== "rendah" && (
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-warn"><Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />Analisis pola: {k.pola.tingkat === "tinggi" ? "sangat" : "agak"} tidak biasa{k.pola.menonjol.length ? ` (${k.pola.menonjol.join(", ")})` : ""}. Beri penjelasan di kabar kegiatan.</p>
                )}
                {k.bendera.map((b) => (
                  <p key={b.jenis} className="mt-1 flex items-start gap-1.5 text-sm text-flag"><Flag className="mt-0.5 size-3.5 shrink-0" aria-hidden />{b.judul}: {b.alasan}</p>
                ))}
              </div>
              <div className="flex gap-2">
                <Link href={`/kegiatan/${k.id}/papan`} className={tombol("hantu", "sm")} title="Cetak papan QR untuk papan proyek"><QrCode className="size-4" aria-hidden /> QR</Link>
                <Link href={`/kegiatan/${k.id}`} className={tombol("hantu", "sm")} aria-label={`Lihat halaman publik ${k.nama}`}><ExternalLink className="size-4" aria-hidden /></Link>
                <button type="button" onClick={() => setBuka(buka === k.id ? null : k.id)} aria-expanded={buka === k.id} className={tombol(buka === k.id ? "kedua" : "utama", "sm")}>
                  {buka === k.id ? <><X className="size-4" aria-hidden /> Tutup</> : <><Camera className="size-4" aria-hidden /> Tambah kabar</>}
                </button>
              </div>
            </div>
            {buka === k.id && <FormKabar k={k} selesai={() => setBuka(null)} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FormKabar({ k, selesai }: { k: KegiatanLengkap; selesai: () => void }) {
  const [hasil, aksi, sedang] = useActionState(tambahKabar, null);
  const [progres, setProgres] = useState(k.progres);
  const [dana, setDana] = useState(k.dana_cair.toLocaleString("id-ID"));
  const v = useGalatForm((f) => ({
    dana_cair: cekRupiah(String(f.get("dana_cair")), "Dana keluar", { maks: k.anggaran }),
    catatan: cekPanjang(String(f.get("catatan")), 10, "Catatan", 800),
  }), `${k.id}-`);
  if (hasil?.ok) {
    return (
      <div className="border-t border-line bg-ok-tint p-4" role="status">
        <p className="font-semibold text-ok">{hasil.pesan}</p>
        <button type="button" onClick={selesai} className="mt-2 text-sm font-semibold text-water underline">Tutup</button>
      </div>
    );
  }
  const danaAngka = Number(dana.replace(/[^\d]/g, ""));
  const timpang = persen(danaAngka, k.anggaran) - progres >= 25;
  return (
    <form action={aksi} noValidate onSubmit={v.onSubmit} className="space-y-4 border-t border-line bg-paper p-4">
      <input type="hidden" name="kegiatan" value={k.id} />
      <div>
        <label htmlFor={`p-${k.id}`} className="font-semibold">Kemajuan pekerjaan: <span className="angka">{progres}%</span></label>
        <input id={`p-${k.id}`} name="progres" type="range" min={0} max={100} step={5} value={progres} onChange={(e) => setProgres(Number(e.target.value))} className="mt-2 w-full accent-[var(--hutan)]" />
      </div>
      <div>
        <label htmlFor={`d-${k.id}`} className="font-semibold">Total dana sudah keluar</label>
        <div className="relative max-w-xs">
          <span className="pointer-events-none absolute left-3 top-[calc(50%+3px)] -translate-y-1/2 text-ink-3">Rp</span>
          <input id={`d-${k.id}`} name="dana_cair" inputMode="numeric" value={dana} onChange={(e) => { const n = e.target.value.replace(/[^\d]/g, ""); setDana(n ? Number(n).toLocaleString("id-ID") : ""); }} {...v.kolom("dana_cair")} className={`${kelasInput} angka pl-10`} />
        </div>
        {v.pesan("dana_cair")}
        {timpang && <p className="mt-1.5 text-sm font-semibold text-warn">Dana keluar jauh lebih cepat dari kemajuan. Jelaskan alasannya di catatan agar warga paham.</p>}
      </div>
      <div>
        <label htmlFor={`c-${k.id}`} className="font-semibold">Catatan untuk warga</label>
        <textarea id={`c-${k.id}`} name="catatan" required minLength={10} maxLength={800} rows={3} {...v.kolom("catatan")} placeholder="Contoh: Pengecoran tahap 2 selesai 120 meter. Material untuk tahap 3 sudah di gudang dusun." className="mt-1.5 w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag" />
        {v.pesan("catatan")}
      </div>
      <InputFoto label="Foto perkembangan" bantuan="Foto terbaru dari lokasi menaikkan skor 'Bukti di lapangan'." />
      {hasil && !hasil.ok && <p role="alert" className="font-semibold text-flag">{hasil.pesan}</p>}
      <button type="submit" disabled={sedang} className={tombol("utama", "md")}>{sedang && <Loader2 className="size-4 animate-spin" aria-hidden />} Simpan kabar</button>
    </form>
  );
}

function FormKegiatanBaru({ tutup }: { tutup: () => void }) {
  const [hasil, aksi, sedang] = useActionState(tambahKegiatan, null);
  const [anggaran, setAnggaran] = useState("");
  const v = useGalatForm((f) => {
    const vol = String(f.get("volume") ?? "").trim();
    return {
      nama: cekPanjang(String(f.get("nama")), 6, "Nama kegiatan", 140),
      lokasi: cekPanjang(String(f.get("lokasi")), 3, "Lokasi", 140),
      anggaran: cekRupiah(String(f.get("anggaran")), "Anggaran", { min: 100_000, maks: 10_000_000_000 }),
      target_selesai: cekTanggalNanti(String(f.get("target_selesai")), "Target selesai"),
      volume: vol && !/^\d+([.,]\d+)?$/.test(vol) ? "Volume hanya boleh berisi angka, contoh: 200 atau 12,5." : vol && Number(vol.replace(",", ".")) <= 0 ? "Volume harus lebih dari 0." : null,
      deskripsi: String(f.get("deskripsi") ?? "").length > 800 ? "Penjelasan maksimal 800 huruf." : null,
    };
  }, "baru-");
  if (hasil?.ok) {
    return (
      <div className="rounded-card border border-ok/30 bg-ok-tint p-4" role="status">
        <p className="font-semibold text-ok">{hasil.pesan}</p>
        <button type="button" onClick={tutup} className="mt-2 text-sm font-semibold text-water underline">Tutup</button>
      </div>
    );
  }
  return (
    <form action={aksi} noValidate onSubmit={v.onSubmit} className="rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Kegiatan baru</h2>
        <button type="button" onClick={tutup} className={tombol("hantu", "sm")}><X className="size-4" aria-hidden /> Batal</button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="nama" className="font-semibold">Nama kegiatan</label><input id="nama" name="nama" required maxLength={140} placeholder="Contoh: Jalan rabat beton Dusun Krajan RT 05" {...v.kolom("nama")} className={kelasInput} />{v.pesan("nama")}</div>
        <div><label htmlFor="bidang" className="font-semibold">Bidang</label>
          <select id="bidang" name="bidang" defaultValue="2" className={kelasInput}>{[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{BIDANG[b].singkat}</option>)}</select></div>
        <div><label htmlFor="lokasi" className="font-semibold">Lokasi</label><input id="lokasi" name="lokasi" required maxLength={140} placeholder="Dusun, RT/RW" {...v.kolom("lokasi")} className={kelasInput} />{v.pesan("lokasi")}</div>
        <div><label htmlFor="anggaran" className="font-semibold">Anggaran (Rp)</label><input id="anggaran" name="anggaran" required inputMode="numeric" placeholder="150.000.000" value={anggaran} onChange={(e) => { const n = e.target.value.replace(/[^\d]/g, "").slice(0, 13); setAnggaran(n ? Number(n).toLocaleString("id-ID") : ""); }} {...v.kolom("anggaran")} className={`${kelasInput} angka`} />{v.pesan("anggaran")}</div>
        <div><label htmlFor="target" className="font-semibold">Target selesai</label><input id="target" name="target_selesai" type="date" required {...v.kolom("target_selesai")} className={kelasInput} />{v.pesan("target_selesai")}</div>
        <div><label htmlFor="volume" className="font-semibold">Volume <span className="text-sm font-normal text-ink-3">(boleh dikosongkan)</span></label><input id="volume" name="volume" inputMode="decimal" placeholder="200" {...v.kolom("volume")} className={kelasInput} />{v.pesan("volume")}</div>
        <div><label htmlFor="satuan" className="font-semibold">Satuan</label>
          <select id="satuan" name="satuan" defaultValue="" className={kelasInput}><option value="">Tidak ada</option><option value="m">meter (m)</option><option value="m²">meter persegi (m²)</option><option value="unit">unit</option></select></div>
        <div className="sm:col-span-2"><label htmlFor="jenis" className="font-semibold">Jenis pekerjaan <span className="text-sm font-normal text-ink-3">(untuk membandingkan harga wajar)</span></label>
          <select id="jenis" name="jenis_standar" defaultValue="" className={kelasInput}><option value="">Lainnya</option>{Object.entries(JENIS_STANDAR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="deskripsi" className="font-semibold">Penjelasan singkat untuk warga</label><textarea id="deskripsi" name="deskripsi" rows={3} maxLength={800} {...v.kolom("deskripsi")} className="mt-1.5 w-full rounded-md border border-line-strong px-3 py-2.5 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag" />{v.pesan("deskripsi")}</div>
      </div>
      {hasil && !hasil.ok && <p role="alert" className="mt-4 font-semibold text-flag">{hasil.pesan}</p>}
      <button type="submit" disabled={sedang} className={tombol("utama", "md", "mt-5")}>{sedang && <Loader2 className="size-4 animate-spin" aria-hidden />} Tambahkan kegiatan</button>
    </form>
  );
}
