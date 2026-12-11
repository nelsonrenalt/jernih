import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Klien service-role. Hanya dipakai di server (server component / server action).
 * Setiap pembacaan memilih kolom aman secara eksplisit; kolom privat
 * (kontak pelapor, sidik verifikasi) tidak pernah dikirim ke browser.
 */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Variabel lingkungan Supabase belum diatur.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
