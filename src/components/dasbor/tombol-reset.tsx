"use client";

import { useActionState, useState } from "react";
import { RotateCcw, Loader2 } from "lucide-react";
import { resetDemo } from "@/lib/aksi/perangkat";
import { tombol } from "@/components/ui/tombol";

export function TombolResetDemo() {
  const [yakin, setYakin] = useState(false);
  const [hasil, aksi, sedang] = useActionState(async () => {
    const r = await resetDemo();
    if (r.ok) setYakin(false);
    return r;
  }, null);
  return (
    <div className="rounded-card border border-dashed border-line-strong bg-paper p-4">
      <p className="font-semibold">Mode demo</p>
      <p className="mt-0.5 text-sm text-ink-2">Silakan coba semua fitur. Jika data sudah berubah banyak, kembalikan ke kondisi awal.</p>
      {!yakin ? (
        <button type="button" onClick={() => setYakin(true)} className={tombol("kedua", "sm", "mt-3")}>
          <RotateCcw className="size-4" aria-hidden /> Kembalikan data demo
        </button>
      ) : (
        <form action={aksi} className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">Semua perubahan demo akan dihapus. Lanjutkan?</span>
          <button type="submit" disabled={sedang} className={tombol("utama", "sm")}>
            {sedang ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />} Ya, kembalikan
          </button>
          <button type="button" onClick={() => setYakin(false)} className={tombol("hantu", "sm")}>Batal</button>
        </form>
      )}
      {hasil && <p role="status" className={`mt-2 text-sm font-semibold ${hasil.ok ? "text-ok" : "text-flag"}`}>{hasil.pesan}</p>}
    </div>
  );
}
