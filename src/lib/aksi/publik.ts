"use server";

import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { enkripsi, samarkan } from "@/lib/privasi";
import { jarakMeter, RADIUS_LOKASI } from "@/lib/jarak";
import { cekKontak, cekNama, rapikanKontak } from "@/lib/validasi";
import { buatKode, cekLaju, ipHash, segarkan, teks, unggahFoto, type HasilAksi } from "./bantu";

const skemaLaporan = z.object({
  desa: z.string().uuid({ message: "Pilih desa terlebih dahulu." }),
  kegiatan: z.string().uuid().nullable(),
  kategori: z.enum(["pertanyaan", "kejanggalan", "kualitas", "usulan"], { message: "Pilih jenis laporan." }),
  judul: z.string().min(8, "Judul terlalu singkat, tulis minimal 8 huruf.").max(140),
  isi: z.string().min(20, "Ceritakan sedikit lebih banyak (minimal 20 huruf) agar perangkat desa paham.").max(2000),
  anonim: z.boolean(),
  nama: z.string().max(80),
  kontak: z.string().max(80),
}).superRefine((x, ctx) => {
  const n = x.anonim ? cekNama(x.nama, false) : cekNama(x.nama);
  if (n) ctx.addIssue({ code: "custom", path: ["nama"], message: x.anonim || x.nama ? n : "Tulis nama Anda, atau pilih kirim tanpa nama." });
  const k = cekKontak(x.kontak);
  if (k) ctx.addIssue({ code: "custom", path: ["kontak"], message: k });
});

export async function kirimLaporan(_: unknown, form: FormData): Promise<HasilAksi<{ kode: string }>> {
  // jebakan bot: kolom tersembunyi harus kosong
  if (teks(form, "situs")) return { ok: false, pesan: "Gagal mengirim." };

  const masukan = {
    desa: teks(form, "desa"),
    kegiatan: teks(form, "kegiatan") || null,
    kategori: teks(form, "kategori"),
    judul: teks(form, "judul", 140),
    isi: teks(form, "isi", 2000),
    anonim: form.get("anonim") === "ya",
    nama: teks(form, "nama", 80),
    kontak: teks(form, "kontak", 80),
  };
  const v = skemaLaporan.safeParse(masukan);
  if (!v.success) {
    const galat: Record<string, string> = {};
    for (const i of v.error.issues) galat[String(i.path[0])] ??= i.message;
    return { ok: false, pesan: "Ada isian yang perlu diperbaiki.", galat };
  }

  const ip = await ipHash();
  if (!(await cekLaju(`lapor:${ip}`, 6, 60))) {
    return { ok: false, pesan: "Terlalu banyak laporan dari perangkat ini. Coba lagi dalam satu jam." };
  }

  const db = supabaseAdmin();
  if (masukan.kegiatan) {
    const { data: k } = await db.from("kegiatan").select("desa_id").eq("id", masukan.kegiatan).maybeSingle();
    if (!k || k.desa_id !== masukan.desa) return { ok: false, pesan: "Kegiatan tidak cocok dengan desa yang dipilih." };
  }

  const foto = await unggahFoto(form.get("foto") as File | null, "laporan");
  if (foto.galat) return { ok: false, pesan: foto.galat, galat: { foto: foto.galat } };

  for (let percobaan = 0; percobaan < 3; percobaan++) {
    const kode = buatKode();
    const { data, error } = await db
      .from("laporan")
      .insert({
        kode,
        desa_id: masukan.desa,
        kegiatan_id: masukan.kegiatan,
        kategori: masukan.kategori,
        judul: samarkan(masukan.judul),
        isi: samarkan(masukan.isi),
        foto: foto.url,
        anonim: masukan.anonim,
        nama_tampil: masukan.anonim ? null : samarkan(masukan.nama),
      })
      .select("id")
      .single();
    if (error?.code === "23505") continue; // kode bentrok, ulangi
    if (error || !data) return { ok: false, pesan: "Laporan gagal disimpan. Coba lagi sebentar lagi." };
    // kontak dienkripsi, tabelnya nggak bisa dibaca publik maupun perangkat desa
    if (masukan.kontak) {
      await db.from("laporan_kontak").insert({ laporan_id: data.id, nama: enkripsi(masukan.nama || null), kontak: enkripsi(rapikanKontak(masukan.kontak)) });
    }
    // retensi: kontak pelapor dihapus 90 hari setelah laporannya selesai
    const batasRetensi = new Date(Date.now() - 90 * 86_400_000).toISOString();
    const { data: kadaluarsa } = await db.from("laporan").select("id").eq("status", "selesai").lt("ditanggapi_at", batasRetensi).limit(200);
    if (kadaluarsa?.length) await db.from("laporan_kontak").delete().in("laporan_id", kadaluarsa.map((x) => x.id));
    segarkan("/", "/desa");
    return { ok: true, data: { kode } };
  }
  return { ok: false, pesan: "Laporan gagal disimpan. Coba lagi." };
}

const skemaVerifikasi = z.object({
  kegiatan: z.string().uuid(),
  penilaian: z.enum(["sesuai", "belum_sesuai", "tidak_ditemukan"], { message: "Pilih salah satu hasil pengecekan." }),
  catatan: z.string().max(500),
});

export async function kirimVerifikasi(_: unknown, form: FormData): Promise<HasilAksi> {
  if (teks(form, "situs")) return { ok: false, pesan: "Gagal mengirim." };
  const v = skemaVerifikasi.safeParse({
    kegiatan: teks(form, "kegiatan"),
    penilaian: teks(form, "penilaian"),
    catatan: teks(form, "catatan", 500),
  });
  if (!v.success) return { ok: false, pesan: v.error.issues[0].message };
  if (v.data.penilaian !== "sesuai" && v.data.catatan.trim().length < 10) return { ok: false, pesan: "Ceritakan singkat apa yang tidak sesuai (minimal 10 huruf)." };
  // koordinat cuma buat hitung jarak, nggak disimpan
  const lat = Number(teks(form, "lat")), lng = Number(teks(form, "lng")), akurasi = Number(teks(form, "akurasi"));
  const adaGps = teks(form, "lat") !== "" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

  const ip = await ipHash();
  if (!(await cekLaju(`verif:${ip}`, 15, 60))) {
    return { ok: false, pesan: "Terlalu banyak pengecekan dari perangkat ini. Coba lagi nanti." };
  }

  // satu suara per perangkat per kegiatan
  const toko = await cookies();
  let idPerangkat = toko.get("jernih-perangkat")?.value;
  if (!idPerangkat || !/^[0-9a-f-]{36}$/.test(idPerangkat)) {
    idPerangkat = crypto.randomUUID();
    toko.set("jernih-perangkat", idPerangkat, { httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365, path: "/" });
  }
  const sidik = createHash("sha256").update(`${idPerangkat}:${v.data.kegiatan}`).digest("hex");

  const foto = await unggahFoto(form.get("foto") as File | null, "verifikasi");
  if (foto.galat) return { ok: false, pesan: foto.galat };

  const db = supabaseAdmin();
  const { data: keg } = await db.from("kegiatan").select("desa_id,lat,lng").eq("id", v.data.kegiatan).maybeSingle();
  if (!keg) return { ok: false, pesan: "Kegiatan tidak ditemukan." };
  const diLokasi =
    adaGps && keg.lat !== null && keg.lng !== null && (!Number.isFinite(akurasi) || akurasi <= 150) && jarakMeter(lat, lng, Number(keg.lat), Number(keg.lng)) <= RADIUS_LOKASI;

  const { error } = await db.from("verifikasi").upsert(
    { kegiatan_id: v.data.kegiatan, penilaian: v.data.penilaian, catatan: samarkan(v.data.catatan), foto: foto.url, sidik, di_lokasi: diLokasi, created_at: new Date().toISOString() },
    { onConflict: "kegiatan_id,sidik" },
  );
  if (error) return { ok: false, pesan: "Pengecekan gagal disimpan. Coba lagi." };
  segarkan(`/kegiatan/${v.data.kegiatan}`, "/desa");
  return { ok: true, pesan: diLokasi ? "Terima kasih! Pengecekan Anda tercatat sebagai dicek di lokasi." : "Terima kasih! Hasil pengecekan Anda sudah tercatat." };
}
