import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * Menyamarkan data pribadi yang tidak sengaja ditulis warga di teks publik:
 * NIK/nomor KK (16 digit), nomor HP, alamat email, dan nomor rekening panjang.
 */
const POLA: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email disamarkan]"],
  [/(?<!\d)\d{16}(?!\d)/g, "[NIK disamarkan]"],
  [/(?<![\w])(?:\+?62|0)8[\d\s.-]{7,13}\d(?!\d)/g, "[nomor HP disamarkan]"],
  [/(?<!\d)\d{10,15}(?!\d)/g, "[nomor disamarkan]"],
];

export function samarkan(teks: string): string {
  return POLA.reduce((t, [pola, ganti]) => t.replace(pola, ganti), teks);
}

export function adaDataPribadi(teks: string): boolean {
  return POLA.some(([pola]) => new RegExp(pola.source).test(teks));
}

/** Kunci 32 byte dari env KUNCI_ENKRIPSI (base64). */
function kunci(): Buffer {
  const k = process.env.KUNCI_ENKRIPSI;
  if (!k) throw new Error("KUNCI_ENKRIPSI belum diatur");
  const buf = Buffer.from(k, "base64");
  return buf.length === 32 ? buf : createHash("sha256").update(k).digest();
}

/** Enkripsi AES-256-GCM. Hasil: iv.tag.data (base64url). */
export function enkripsi(teks: string | null): string | null {
  if (!teks) return null;
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", kunci(), iv);
  const data = Buffer.concat([c.update(teks, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function dekripsi(sandi: string | null): string | null {
  if (!sandi) return null;
  const [iv, tag, data] = sandi.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = createDecipheriv("aes-256-gcm", kunci(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}
