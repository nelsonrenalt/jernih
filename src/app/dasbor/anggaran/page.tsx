import { wajibPerangkat } from "@/lib/sesi";
import { dataDasbor } from "@/lib/data";
import { relatif } from "@/lib/format";
import { FormAnggaran } from "@/components/dasbor/form-anggaran";

export default async function DasborAnggaran() {
  const p = await wajibPerangkat();
  const d = await dataDasbor(p.desa_id);
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Anggaran desa</h1>
      <p className="mt-1 text-ink-2">
        Perbarui kolom <strong>Sudah dipakai</strong> setiap bulan. Perubahan langsung tampil di halaman publik. Terakhir diperbarui {relatif(d.ringkas.diperbarui)}.
      </p>
      <FormAnggaran anggaran={d.anggaran} />
    </div>
  );
}
