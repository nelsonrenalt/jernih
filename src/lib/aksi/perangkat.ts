"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseSesi } from "@/lib/supabase/server";
import { samarkan } from "@/lib/privasi";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { wajibPerangkat } from "@/lib/sesi";
import { AKUN_DEMO } from "@/lib/demo/data";
import { terapkanDemo } from "@/lib/demo/terapkan";
import { cekLaju, ipHash, segarkan, teks, unggahFoto, type HasilAksi } from "./bantu";

// ---------------------------------------------------------------------------
// Masuk & keluar
// ---------------------------------------------------------------------------

export async function masuk(_: unknown, form: FormData): Promise<HasilAksi> {
  const email = teks(form, "email", 120).toLowerCase();
  const sandi = String(form.get("sandi") ?? "");
  if (!email || !sandi) return { ok: false, pesan: "Isi email dan kata sandi." };
  const ip = await ipHash();
  if (!(await cekLaju(`masuk:${ip}`, 10, 15))) return { ok: false, pesan: "Terlalu banyak percobaan. Tunggu 15 menit." };
  const sb = await supabaseSesi();
  const { error } = await sb.auth.signInWithPassword({ email, password: sandi });
  if (error) return { ok: false, pesan: "Email atau kata sandi salah." };
  redirect("/dasbor");
}

export async function masukDemo(): Promise<HasilAksi> {
  const sandi = process.env.DEMO_PASSWORD;
  if (!sandi) return { ok: false, pesan: "Akun demo belum disiapkan." };
  const sb = await supabaseSesi();
  const { error } = await sb.auth.signInWithPassword({ email: AKUN_DEMO.email, password: sandi });
  if (error) return { ok: false, pesan: "Akun demo sedang tidak tersedia. Coba lagi sebentar." };
  redirect("/dasbor");
}

export async function keluar() {
  const sb = await supabaseSesi();
  await sb.auth.signOut();
  redirect("/");
}

/** Keluar lalu kembali ke halaman masuk, untuk berganti akun. */
export async function keluarGantiAkun() {
  const sb = await supabaseSesi();
  await sb.auth.signOut();
  redirect("/masuk");
}

// ---------------------------------------------------------------------------
// Anggaran
// ---------------------------------------------------------------------------

export async function simpanRealisasi(_: unknown, form: FormData): Promise<HasilAksi> {
  const p = await wajibPerangkat();
  const db = supabaseAdmin();
  const { data: milik } = await db.from("anggaran").select("id,anggaran,realisasi").eq("desa_id", p.desa_id);
  const peta = new Map((milik ?? []).map((a) => [a.id as string, a]));
  const ubah: { id: string; realisasi: number }[] = [];
  for (const [k, v] of form.entries()) {
    if (!k.startsWith("r_")) continue;
    const id = k.slice(2);
    const baris = peta.get(id);
    if (!baris) continue;
    const angka = Number(String(v).replace(/[^\d]/g, ""));
    if (!Number.isFinite(angka) || angka < 0) return { ok: false, pesan: "Isi realisasi dengan angka rupiah yang benar." };
    if (angka > Number(baris.anggaran) * 1.1) return { ok: false, pesan: "Realisasi tidak boleh lebih dari 110% anggaran. Periksa kembali angka Anda." };
    if (angka !== Number(baris.realisasi)) ubah.push({ id, realisasi: angka });
  }
  const sekarang = new Date().toISOString();
  for (const u of ubah) {
    const { error } = await db.from("anggaran").update({ realisasi: u.realisasi, updated_at: sekarang }).eq("id", u.id).eq("desa_id", p.desa_id);
    if (error) return { ok: false, pesan: "Gagal menyimpan. Coba lagi." };
  }
  // tandai anggaran sebagai diperbarui meski angka tidak berubah (konfirmasi berkala)
  await db.from("anggaran").update({ updated_at: sekarang }).eq("desa_id", p.desa_id);
  await db.from("desa").update({ updated_at: sekarang }).eq("id", p.desa_id);
  segarkan("/dasbor", "/dasbor/anggaran");
  return { ok: true, pesan: ubah.length ? `${ubah.length} pos anggaran diperbarui dan langsung tampil untuk warga.` : "Data dikonfirmasi masih sama. Tanggal pembaruan disegarkan." };
}

// ---------------------------------------------------------------------------
// Kegiatan
// ---------------------------------------------------------------------------

const skemaKabar = z.object({
  kegiatan: z.string().uuid(),
  progres: z.coerce.number().int().min(0).max(100),
  dana_cair: z.coerce.number().int().min(0),
  catatan: z.string().min(10, "Tulis catatan minimal 10 huruf agar warga paham.").max(800),
});

export async function tambahKabar(_: unknown, form: FormData): Promise<HasilAksi> {
  const p = await wajibPerangkat();
  const v = skemaKabar.safeParse({
    kegiatan: teks(form, "kegiatan"),
    progres: teks(form, "progres"),
    dana_cair: teks(form, "dana_cair").replace(/[^\d]/g, "") || "0",
    catatan: teks(form, "catatan", 800),
  });
  if (!v.success) return { ok: false, pesan: v.error.issues[0].message };
  const db = supabaseAdmin();
  const { data: k } = await db.from("kegiatan").select("id,desa_id,anggaran,progres").eq("id", v.data.kegiatan).maybeSingle();
  if (!k || k.desa_id !== p.desa_id) return { ok: false, pesan: "Kegiatan tidak ditemukan." };
  if (v.data.dana_cair > Number(k.anggaran)) return { ok: false, pesan: "Dana keluar tidak boleh melebihi anggaran kegiatan." };
  const foto = await unggahFoto(form.get("foto") as File | null, "kabar");
  if (foto.galat) return { ok: false, pesan: foto.galat };

  const hariIni = new Date().toISOString();
  const { error } = await db.from("kabar_kegiatan").insert({
    kegiatan_id: k.id,
    tanggal: hariIni.slice(0, 10),
    progres: v.data.progres,
    dana_cair: v.data.dana_cair,
    catatan: samarkan(v.data.catatan),
    foto: foto.url,
    sidik_foto: foto.sidik ?? null,
    oleh: p.nama,
  });
  if (error) return { ok: false, pesan: "Gagal menyimpan kabar. Coba lagi." };
  await db
    .from("kegiatan")
    .update({
      progres: v.data.progres,
      dana_cair: v.data.dana_cair,
      status: v.data.progres >= 100 ? "selesai" : v.data.progres > 0 ? "berjalan" : "rencana",
      ...(foto.url ? { foto_sampul: foto.url } : {}),
      updated_at: hariIni,
    })
    .eq("id", k.id);
  segarkan("/dasbor", "/dasbor/kegiatan", `/kegiatan/${k.id}`);
  return { ok: true, pesan: "Kabar terbaru tersimpan dan langsung tampil untuk warga." };
}

const skemaKegiatan = z.object({
  nama: z.string().min(6, "Nama kegiatan terlalu singkat.").max(140),
  bidang: z.coerce.number().int().min(1).max(5),
  lokasi: z.string().min(3, "Isi lokasi kegiatan.").max(140),
  deskripsi: z.string().max(800),
  anggaran: z.coerce.number().int().min(100_000, "Anggaran minimal Rp100.000."),
  volume: z.coerce.number().min(0).optional(),
  satuan: z.string().max(12),
  jenis_standar: z.string().max(40),
  target_selesai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal target selesai."),
  pelaksana: z.string().max(80),
});

export async function tambahKegiatan(_: unknown, form: FormData): Promise<HasilAksi<{ id: string }>> {
  const p = await wajibPerangkat();
  const v = skemaKegiatan.safeParse({
    nama: teks(form, "nama", 140),
    bidang: teks(form, "bidang"),
    lokasi: teks(form, "lokasi", 140),
    deskripsi: teks(form, "deskripsi", 800),
    anggaran: teks(form, "anggaran").replace(/[^\d]/g, ""),
    volume: teks(form, "volume") ? teks(form, "volume").replace(",", ".") : undefined,
    satuan: teks(form, "satuan", 12),
    jenis_standar: teks(form, "jenis_standar", 40),
    target_selesai: teks(form, "target_selesai"),
    pelaksana: teks(form, "pelaksana", 80),
  });
  if (!v.success) return { ok: false, pesan: v.error.issues[0].message };
  const db = supabaseAdmin();
  const { data: desa } = await db.from("desa").select("lat,lng,nama").eq("id", p.desa_id).single();
  const lat = Number(teks(form, "lat")) || (desa ? desa.lat + (Math.random() - 0.5) / 200 : null);
  const lng = Number(teks(form, "lng")) || (desa ? desa.lng + (Math.random() - 0.5) / 200 : null);
  const { data, error } = await db
    .from("kegiatan")
    .insert({
      desa_id: p.desa_id,
      bidang: v.data.bidang,
      nama: v.data.nama,
      deskripsi: v.data.deskripsi,
      lokasi: v.data.lokasi,
      lat,
      lng,
      volume: v.data.volume || null,
      satuan: v.data.satuan || null,
      jenis_standar: v.data.jenis_standar || null,
      anggaran: v.data.anggaran,
      target_selesai: v.data.target_selesai,
      pelaksana: v.data.pelaksana || `TPK Desa ${desa?.nama ?? ""}`.trim(),
      status: "rencana",
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, pesan: "Gagal menambah kegiatan. Coba lagi." };
  // kegiatan baru juga tercatat di belanja APBDes
  await db.from("anggaran").insert({
    desa_id: p.desa_id,
    jenis: "belanja",
    kategori: String(v.data.bidang),
    uraian: v.data.nama,
    anggaran: v.data.anggaran,
    realisasi: 0,
    urutan: 99,
  });
  segarkan("/dasbor", "/dasbor/kegiatan");
  return { ok: true, data: { id: data.id }, pesan: "Kegiatan baru ditambahkan dan tampil di peta desa." };
}

// ---------------------------------------------------------------------------
// Laporan warga
// ---------------------------------------------------------------------------

export async function tanggapiLaporan(_: unknown, form: FormData): Promise<HasilAksi> {
  const p = await wajibPerangkat();
  const id = teks(form, "laporan");
  const isi = teks(form, "isi", 1500);
  const selesai = form.get("selesai") === "ya";
  if (isi.length < 15) return { ok: false, pesan: "Tulis jawaban yang jelas (minimal 15 huruf)." };
  const db = supabaseAdmin();
  const { data: l } = await db.from("laporan").select("id,desa_id,ditanggapi_at").eq("id", id).maybeSingle();
  if (!l || l.desa_id !== p.desa_id) return { ok: false, pesan: "Laporan tidak ditemukan." };
  const sekarang = new Date().toISOString();
  const { error } = await db.from("tanggapan").insert({ laporan_id: id, isi: samarkan(isi), oleh: p.nama, jabatan: p.jabatan, created_at: sekarang });
  if (error) return { ok: false, pesan: "Gagal mengirim jawaban." };
  await db
    .from("laporan")
    .update({ status: selesai ? "selesai" : "ditanggapi", ditanggapi_at: l.ditanggapi_at ?? sekarang })
    .eq("id", id);
  segarkan("/dasbor", "/dasbor/laporan");
  return { ok: true, pesan: "Jawaban terkirim dan tampil untuk semua warga." };
}

export async function tandaiDiproses(form: FormData) {
  const p = await wajibPerangkat();
  const id = teks(form, "laporan");
  const db = supabaseAdmin();
  await db.from("laporan").update({ status: "diproses" }).eq("id", id).eq("desa_id", p.desa_id).eq("status", "diterima");
  segarkan("/dasbor", "/dasbor/laporan");
}

// ---------------------------------------------------------------------------
// Reset data demo
// ---------------------------------------------------------------------------

export async function resetDemo(): Promise<HasilAksi> {
  await wajibPerangkat();
  const sandi = process.env.DEMO_PASSWORD;
  if (!sandi) return { ok: false, pesan: "Akun demo belum disiapkan." };
  const sb = await supabaseSesi();
  const { data } = await sb.auth.getUser();
  if (data.user?.email !== AKUN_DEMO.email) return { ok: false, pesan: "Hanya akun demo yang dapat mengembalikan data demo." };
  if (!(await cekLaju("reset-demo", 6, 10))) return { ok: false, pesan: "Data demo baru saja dikembalikan. Coba lagi beberapa menit lagi." };
  try {
    await terapkanDemo(supabaseAdmin(), sandi, new Date(), data.user.id);
  } catch {
    return { ok: false, pesan: "Gagal mengembalikan data demo." };
  }
  segarkan("/", "/desa", "/dasbor");
  return { ok: true, pesan: "Data demo sudah dikembalikan ke kondisi awal." };
}
