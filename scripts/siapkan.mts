/**
 * Menyiapkan database: menjalankan migrasi SQL lalu mengisi data simulasi.
 * Jalankan: npm run siapkan   (membaca .env.local)
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";
import { terapkanDemo } from "../src/lib/demo/terapkan.ts";

const perlu = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "DEMO_PASSWORD"];
for (const k of perlu) {
  if (!process.env[k]) {
    console.error(`Variabel ${k} belum diisi di .env.local`);
    process.exit(1);
  }
}

// Migrasi dijalankan bila DATABASE_URL tersedia; tanpa itu, jalankan SQL di
// supabase/migrations lewat SQL Editor Supabase lalu ulangi skrip ini.
if (process.env.DATABASE_URL) {
  const folder = join(import.meta.dirname, "..", "supabase", "migrations");
  const klien = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await klien.connect();
  for (const berkas of readdirSync(folder).filter((f) => f.endsWith(".sql")).sort()) {
    process.stdout.write(`migrasi ${berkas} ... `);
    await klien.query(readFileSync(join(folder, berkas), "utf8"));
    console.log("ok");
  }
  await klien.end();
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const hasil = await terapkanDemo(db, process.env.DEMO_PASSWORD!);
console.log(`data simulasi: ${hasil.desa} desa, ${hasil.kegiatan} kegiatan, ${hasil.laporan} laporan`);
