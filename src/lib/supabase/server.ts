import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/** Klien yang membawa sesi login perangkat desa dari cookie. */
export async function supabaseSesi() {
  const toko = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => toko.getAll(),
        setAll: (daftar) => {
          try {
            daftar.forEach(({ name, value, options }) => toko.set(name, value, options));
          } catch {
            // dipanggil dari server component: abaikan, proxy yang menyegarkan sesi
          }
        },
      },
    },
  );
}
