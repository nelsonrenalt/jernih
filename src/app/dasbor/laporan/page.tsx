import { wajibPerangkat } from "@/lib/sesi";
import { dataDasbor } from "@/lib/data";
import { KelolaLaporan } from "@/components/dasbor/kelola-laporan";

export default async function DasborLaporan() {
  const p = await wajibPerangkat();
  const d = await dataDasbor(p.desa_id);
  const urut = [...d.laporan].sort((a, b) => Number(!!a.ditanggapi_at) - Number(!!b.ditanggapi_at) || +new Date(a.created_at) - +new Date(b.created_at));
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pertanyaan warga</h1>
      <p className="mt-1 text-ink-2">Jawaban Anda tampil untuk semua warga. Usahakan menjawab dalam 7 hari. Identitas pelapor anonim tidak terlihat oleh siapa pun.</p>
      <KelolaLaporan laporan={urut} />
    </div>
  );
}
