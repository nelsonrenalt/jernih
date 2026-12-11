import { wajibPerangkat } from "@/lib/sesi";
import { dataDasbor } from "@/lib/data";
import { KelolaKegiatan } from "@/components/dasbor/kelola-kegiatan";

export default async function DasborKegiatan() {
  const p = await wajibPerangkat();
  const d = await dataDasbor(p.desa_id);
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kegiatan desa</h1>
      <p className="mt-1 text-ink-2">Tambahkan kabar dan foto setiap ada kemajuan. Warga melihatnya di halaman kegiatan.</p>
      <KelolaKegiatan kegiatan={d.kegiatan} />
    </div>
  );
}
