import "server-only";
import sharp from "sharp";

/**
 * Sidik visual foto (difference hash / dHash, 64 bit).
 * Foto yang sama, walau dikompres ulang, diperkecil, atau sedikit diubah
 * kecerahannya, menghasilkan sidik yang hampir sama. Dipakai untuk mendeteksi
 * foto bukti yang dipakai ulang di kegiatan lain.
 */
export async function sidikFoto(buf: Buffer): Promise<string> {
  const px = await sharp(buf).rotate().grayscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bit = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bit += px[y * 9 + x] > px[y * 9 + x + 1] ? "1" : "0";
  return BigInt("0b" + bit).toString(16).padStart(16, "0");
}
