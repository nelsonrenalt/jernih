import { CircleCheck, Flag, Hourglass, CircleDashed, TriangleAlert, Clock3, MessageCircleReply, CheckCheck, Inbox } from "lucide-react";
import type { Skor } from "@/lib/skor";
import type { StatusKegiatan, StatusLaporan } from "@/lib/types";
import { STATUS_KEGIATAN, STATUS_LAPORAN } from "@/lib/istilah";

const dasar = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8rem] font-semibold leading-none whitespace-nowrap";

export function LencanaPredikat({ predikat }: { predikat: Skor["predikat"] }) {
  const gaya =
    predikat === "Jernih" ? "bg-ok-tint text-ok" : predikat === "Cukup jernih" ? "bg-water-tint text-water" : "bg-warn-tint text-warn";
  const Ikon = predikat === "Jernih" ? CircleCheck : predikat === "Cukup jernih" ? CircleDashed : TriangleAlert;
  return (
    <span className={`${dasar} ${gaya}`}>
      <Ikon className="size-3.5" aria-hidden />
      {predikat}
    </span>
  );
}

export function LencanaStatusKegiatan({ status }: { status: StatusKegiatan }) {
  const gaya = status === "selesai" ? "bg-ok-tint text-ok" : status === "berjalan" ? "bg-water-tint text-water" : "bg-surface-2 text-ink-2";
  const Ikon = status === "selesai" ? CircleCheck : status === "berjalan" ? Hourglass : CircleDashed;
  return (
    <span className={`${dasar} ${gaya}`}>
      <Ikon className="size-3.5" aria-hidden />
      {STATUS_KEGIATAN[status]}
    </span>
  );
}

export function LencanaBendera({ jumlah, ringkas = false, satuan = "kegiatan perlu perhatian" }: { jumlah: number; ringkas?: boolean; satuan?: string }) {
  if (jumlah === 0) return null;
  return (
    <span className={`${dasar} bg-flag-tint text-flag`} title={`${jumlah} ${satuan}`}>
      <Flag className="size-3.5" aria-hidden />
      {ringkas ? <>{jumlah}<span className="sr-only"> {satuan}</span></> : `${jumlah} ${satuan}`}
    </span>
  );
}

export function LencanaStatusLaporan({ status }: { status: StatusLaporan }) {
  const peta = {
    diterima: { gaya: "bg-surface-2 text-ink-2", Ikon: Inbox },
    diproses: { gaya: "bg-warn-tint text-warn", Ikon: Clock3 },
    ditanggapi: { gaya: "bg-water-tint text-water", Ikon: MessageCircleReply },
    selesai: { gaya: "bg-ok-tint text-ok", Ikon: CheckCheck },
  }[status];
  return (
    <span className={`${dasar} ${peta.gaya}`}>
      <peta.Ikon className="size-3.5" aria-hidden />
      {STATUS_LAPORAN[status].label}
    </span>
  );
}

export function LabelSimulasi({ className = "" }: { className?: string }) {
  return (
    <span className={`${dasar} border border-contour/40 bg-contour-tint text-contour-ink ${className}`}>
      Data simulasi
    </span>
  );
}
