import type { Metadata } from "next";
import { wajibPerangkat } from "@/lib/sesi";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NavDasbor } from "@/components/dasbor/nav-dasbor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dasbor desa", robots: { index: false } };

export default async function LayoutDasbor({ children }: { children: React.ReactNode }) {
  const p = await wajibPerangkat();
  const { data: desa } = await supabaseAdmin().from("desa").select("nama,slug").eq("id", p.desa_id).single();
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <NavDasbor nama={p.nama} jabatan={p.jabatan} desa={desa?.nama ?? ""} slug={desa?.slug ?? ""} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
