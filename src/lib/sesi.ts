import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseSesi } from "./supabase/server";
import { supabaseAdmin } from "./supabase/admin";
import type { Perangkat } from "./types";

/** Perangkat desa yang sedang masuk, atau null. */
export const perangkatSaatIni = cache(async (): Promise<Perangkat | null> => {
  const sb = await supabaseSesi();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: p } = await supabaseAdmin().from("perangkat").select("id,desa_id,nama,jabatan").eq("id", data.user.id).maybeSingle();
  return (p as Perangkat) ?? null;
});

export async function wajibPerangkat(): Promise<Perangkat> {
  const p = await perangkatSaatIni();
  if (!p) redirect("/masuk");
  return p;
}
