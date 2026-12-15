// aturan isian yang dipakai di browser dan di server, biar pesannya sama

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function cekEmail(s: string): string | null {
  const v = s.trim();
  if (!v) return "Email wajib diisi.";
  if (!POLA_EMAIL.test(v)) return "Format email belum benar, contoh: nama@gmail.com.";
  return null;
}

// nomor HP Indonesia: boleh pakai spasi, titik, strip, kurung, dan awalan +62
export function rapikanHp(s: string): string {
  let d = s.replace(/[\s.\-()]/g, "");
  if (d.startsWith("+62")) d = "0" + d.slice(3);
  else if (d.startsWith("62")) d = "0" + d.slice(2);
  return d;
}

export function cekHp(s: string): string | null {
  const v = s.trim();
  if (!v) return "Nomor HP wajib diisi.";
  if (!/^\+?[\d\s.\-()]+$/.test(v)) return "Nomor HP hanya boleh berisi angka.";
  const d = rapikanHp(v);
  if (!/^\d+$/.test(d)) return "Nomor HP hanya boleh berisi angka.";
  if (!d.startsWith("08")) return "Nomor HP diawali 08 atau +62, contoh: 0812 3456 7890.";
  if (d.length < 10) return "Nomor HP terlalu pendek, minimal 10 angka.";
  if (d.length > 13) return "Nomor HP terlalu panjang, maksimal 13 angka.";
  return null;
}

// kolom "Nomor HP atau email": boleh kosong
export function cekKontak(s: string): string | null {
  const v = s.trim();
  if (!v) return null;
  if (v.includes("@")) return cekEmail(v);
  // diawali angka/+ berarti niatnya nomor HP; kalau diawali huruf tapi tanpa @, mungkin email yang salah ketik
  if (!/^[+\d(]/.test(v)) return "Tulis nomor HP (angka saja) atau email yang benar, contoh: nama@gmail.com.";
  return cekHp(v);
}

export function rapikanKontak(s: string): string {
  const v = s.trim();
  if (!v) return "";
  return v.includes("@") ? v.toLowerCase() : rapikanHp(v);
}

export function cekNama(s: string, wajib = true): string | null {
  const v = s.trim();
  if (!v) return wajib ? "Nama wajib diisi." : null;
  if (v.length < 2) return "Nama terlalu pendek.";
  if (/\d/.test(v)) return "Nama tidak boleh berisi angka.";
  if (!/^[\p{L}\s.'-]+$/u.test(v)) return "Nama hanya boleh berisi huruf, spasi, titik, dan tanda petik.";
  return null;
}

export function cekPanjang(s: string, min: number, label: string, max?: number): string | null {
  const v = s.trim();
  if (!v) return `${label} wajib diisi.`;
  if (v.length < min) return `${label} terlalu singkat, minimal ${min} huruf.`;
  if (max && v.length > max) return `${label} terlalu panjang, maksimal ${max} huruf.`;
  return null;
}

export const angkaDari = (s: string) => Number(s.replace(/[^\d]/g, "") || "0");

export function cekRupiah(s: string, label: string, { min = 0, maks }: { min?: number; maks?: number } = {}): string | null {
  if (!s.trim()) return `${label} wajib diisi.`;
  if (/[^\d.\s]/.test(s.replace(/^Rp/i, ""))) return `${label} hanya boleh berisi angka.`;
  const n = angkaDari(s);
  if (n < min) return `${label} minimal Rp${min.toLocaleString("id-ID")}.`;
  if (maks != null && n > maks) return `${label} tidak boleh lebih dari Rp${maks.toLocaleString("id-ID")}.`;
  return null;
}

export function cekKodeLaporan(s: string): string | null {
  const v = s.trim().toUpperCase().replace(/^JRN-?/, "").replace(/[\s-]/g, "");
  if (!v) return "Tulis kode laporan Anda.";
  if (!/^[A-Z0-9]+$/.test(v)) return "Kode hanya berisi huruf dan angka.";
  if (v.length !== 6) return "Kode laporan terdiri dari 6 huruf/angka, contoh: 7K2Q9A.";
  return null;
}

export function cekTanggalNanti(s: string, label: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return `Pilih ${label.toLowerCase()}.`;
  const hariIni = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  if (s < hariIni) return `${label} tidak boleh sebelum hari ini.`;
  return null;
}
