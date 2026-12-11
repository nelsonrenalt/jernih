import "server-only";
import { createHash, randomInt } from "node:crypto";
import { headers } from "next/headers";
import sharp from "sharp";
import { sidikFoto } from "@/lib/sidik-foto";
import { revalidatePath, revalidateTag } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { TAG_DATA } from "@/lib/data";

export type HasilAksi<T = undefined> = { ok: true; data?: T; pesan?: string } | { ok: false; pesan: string; galat?: Record<string, string> };

const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];
const MAKS_FOTO = 5 * 1024 * 1024;

export async function ipHash(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "lokal";
  return createHash("sha256").update(`${ip}:${process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12)}`).digest("hex").slice(0, 32);
}

/** Pembatas laju sederhana berbasis tabel: maksimal `batas` aksi per `menit`. */
export async function cekLaju(kunci: string, batas: number, menit: number): Promise<boolean> {
  const db = supabaseAdmin();
  const sejak = new Date(Date.now() - menit * 60_000).toISOString();
  const { count } = await db.from("jejak_aksi").select("id", { count: "exact", head: true }).eq("kunci", kunci).gte("created_at", sejak);
  if ((count ?? 0) >= batas) return false;
  await db.from("jejak_aksi").insert({ kunci });
  // pembersihan berkala: sidik anti-spam tidak disimpan lebih dari 1 hari
  if (Math.random() < 0.1) await db.from("jejak_aksi").delete().lt("created_at", new Date(Date.now() - 86_400_000).toISOString());
  return true;
}

/** Validasi dan unggah foto bukti ke Supabase Storage; mengembalikan URL publik. */
export async function unggahFoto(file: File | null, folder: string): Promise<{ url: string | null; sidik?: string; galat?: string }> {
  if (!file || file.size === 0) return { url: null };
  if (!TIPE_FOTO.includes(file.type)) return { url: null, galat: "Foto harus berformat JPG, PNG, atau WEBP." };
  if (file.size > MAKS_FOTO) return { url: null, galat: "Ukuran foto paling besar 5 MB." };
  const buf = Buffer.from(await file.arrayBuffer());
  // cek tanda tangan berkas, bukan hanya tipe yang dikirim browser
  const jpg = buf[0] === 0xff && buf[1] === 0xd8;
  const png = buf[0] === 0x89 && buf[1] === 0x50;
  const webp = buf.subarray(8, 12).toString() === "WEBP";
  if (!jpg && !png && !webp) return { url: null, galat: "Berkas tidak dikenali sebagai foto." };
  // tulis ulang gambar: membuang metadata EXIF (termasuk lokasi GPS & merek HP),
  // menormalkan orientasi, memperkecil, dan menolak berkas yang rusak/berbahaya
  let bersih: Buffer;
  try {
    bersih = await sharp(buf, { limitInputPixels: 40_000_000, failOn: "error" })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
  } catch {
    return { url: null, galat: "Foto tidak bisa dibaca. Coba ambil foto ulang." };
  }
  const path = `${folder}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.webp`;
  const db = supabaseAdmin();
  const { error } = await db.storage.from("bukti").upload(path, bersih, { contentType: "image/webp", upsert: false, cacheControl: "31536000" });
  if (error) return { url: null, galat: "Foto gagal diunggah. Coba lagi sebentar lagi." };
  return { url: db.storage.from("bukti").getPublicUrl(path).data.publicUrl, sidik: await sidikFoto(bersih) };
}

export function buatKode(): string {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += huruf[randomInt(huruf.length)];
  return `JRN-${s}`;
}

export function segarkan(...jalur: string[]) {
  revalidateTag(TAG_DATA, { expire: 0 });
  for (const j of jalur) revalidatePath(j);
}

export function teks(form: FormData, nama: string, maks = 2000): string {
  return String(form.get(nama) ?? "").trim().slice(0, maks);
}
