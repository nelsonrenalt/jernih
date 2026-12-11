import type { SupabaseClient } from "@supabase/supabase-js";
import { AKUN_DEMO, buatDataDemo } from "./data.ts";

const NOL = "00000000-0000-0000-0000-000000000000";

/** Memastikan akun demo perangkat desa ada di Supabase Auth; mengembalikan id-nya. */
export async function pastikanAkunDemo(db: SupabaseClient, sandi: string): Promise<string> {
  const buat = await db.auth.admin.createUser({ email: AKUN_DEMO.email, password: sandi, email_confirm: true });
  if (buat.data.user) return buat.data.user.id;
  for (let hal = 1; hal <= 10; hal++) {
    const { data, error } = await db.auth.admin.listUsers({ page: hal, perPage: 200 });
    if (error) throw error;
    const ada = data.users.find((u) => u.email === AKUN_DEMO.email);
    if (ada) {
      await db.auth.admin.updateUserById(ada.id, { password: sandi });
      return ada.id;
    }
    if (data.users.length < 200) break;
  }
  throw new Error("Akun demo tidak dapat dibuat: " + buat.error?.message);
}

/** Foto contoh ada di /public/foto, jadi semua isi bucket adalah unggahan pengunjung demo. */
async function kosongkanBukti(db: SupabaseClient) {
  for (const folder of ["kabar", "laporan", "verifikasi"]) {
    const { data: hari } = await db.storage.from("bukti").list(folder, { limit: 1000 });
    for (const h of hari ?? []) {
      const { data: berkas } = await db.storage.from("bukti").list(`${folder}/${h.name}`, { limit: 1000 });
      const jalur = (berkas ?? []).map((b) => `${folder}/${h.name}/${b.name}`);
      if (jalur.length) await db.storage.from("bukti").remove(jalur);
    }
  }
}

/**
 * Menghapus seluruh data desa lalu mengisi ulang data simulasi.
 * idAkunAda: bila dipanggil dari dasbor, akun demo sudah ada; sandinya tidak
 * diubah agar sesi pengguna yang sedang masuk tidak terputus.
 */
export async function terapkanDemo(db: SupabaseClient, sandi: string, sekarang = new Date(), idAkunAda?: string) {
  const paket = buatDataDemo(sekarang);
  const hapus = await db.from("desa").delete().neq("id", NOL); // berantai ke semua tabel turunan
  if (hapus.error) throw hapus.error;
  await db.from("jejak_aksi").delete().lt("created_at", new Date(Date.now() - 86_400_000).toISOString());
  await kosongkanBukti(db);

  const urutan: [string, Record<string, unknown>[]][] = [
    ["desa", paket.desa],
    ["anggaran", paket.anggaran],
    ["kegiatan", paket.kegiatan],
    ["kabar_kegiatan", paket.kabar_kegiatan],
    ["verifikasi", paket.verifikasi],
    ["laporan", paket.laporan],
    ["tanggapan", paket.tanggapan],
  ];
  for (const [tabel, baris] of urutan) {
    if (!baris.length) continue;
    const { error } = await db.from(tabel).insert(baris);
    if (error) throw new Error(`${tabel}: ${error.message}`);
  }

  const idAkun = idAkunAda ?? (await pastikanAkunDemo(db, sandi));
  const desaDemo = paket.desa.find((d) => d.slug === AKUN_DEMO.slugDesa)!;
  const { error } = await db
    .from("perangkat")
    .upsert({ id: idAkun, desa_id: desaDemo.id, nama: AKUN_DEMO.nama, jabatan: AKUN_DEMO.jabatan });
  if (error) throw new Error("perangkat: " + error.message);
  return { desa: paket.desa.length, kegiatan: paket.kegiatan.length, laporan: paket.laporan.length };
}
