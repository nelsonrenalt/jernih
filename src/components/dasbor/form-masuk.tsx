"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, PlayCircle } from "lucide-react";
import { masuk, masukDemo } from "@/lib/aksi/perangkat";
import { tombol } from "@/components/ui/tombol";
import { cekEmail } from "@/lib/validasi";

export function FormMasuk() {
  const [hasil, aksi, sedang] = useActionState(masuk, null);
  const [hasilDemo, aksiDemo, sedangDemo] = useActionState(masukDemo, null);
  const [lihat, setLihat] = useState(false);
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [galat, setGalat] = useState<{ email?: string; sandi?: string }>({});
  const periksa = (e = email, p = sandi) => {
    const g: { email?: string; sandi?: string } = {};
    const m = cekEmail(e); if (m) g.email = m;
    if (!p) g.sandi = "Kata sandi wajib diisi.";
    else if (p.length < 6) g.sandi = "Kata sandi minimal 6 karakter.";
    return g;
  };

  return (
    <div className="rounded-[14px] border border-line bg-surface p-6 shadow-pop sm:p-7">
      <div className="rounded-md border border-sawah bg-sawah-tint p-4">
        <p className="font-bold text-hutan">Mencoba Jernih?</p>
        <p className="mt-1 text-sm text-ink-2">Masuk sebagai Sekretaris Desa Sukamaju (data simulasi) tanpa perlu mengetik apa pun.</p>
        <form action={aksiDemo} className="mt-3">
          <button type="submit" disabled={sedangDemo} className={tombol("utama", "md", "w-full")}>
            {sedangDemo ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <PlayCircle className="size-4" aria-hidden />}
            Masuk sebagai demo
          </button>
        </form>
        {hasilDemo && !hasilDemo.ok && <p role="alert" className="mt-2 text-sm font-semibold text-flag">{hasilDemo.pesan}</p>}
      </div>

      <div className="my-6 flex items-center gap-3 text-sm text-ink-3">
        <span className="h-px flex-1 bg-line" /> atau dengan akun desa <span className="h-px flex-1 bg-line" />
      </div>

      <form
        action={aksi}
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          const g = periksa();
          setGalat(g);
          const pertama = g.email ? "email" : g.sandi ? "sandi" : null;
          if (pertama) { e.preventDefault(); document.getElementById(pertama)?.focus(); }
        }}
      >
        <div>
          <label htmlFor="email" className="font-semibold">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => { setEmail(e.target.value); if (galat.email) setGalat((g) => ({ ...g, email: periksa(e.target.value).email })); }} onBlur={() => email && setGalat((g) => ({ ...g, email: periksa().email }))} aria-invalid={!!galat.email} aria-describedby="galat-email" className="mt-1.5 h-12 w-full rounded-md border border-line-strong px-3.5 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag" />
          {galat.email && <p id="galat-email" role="alert" className="mt-1 text-sm font-semibold text-flag">{galat.email}</p>}
        </div>
        <div>
          <label htmlFor="sandi" className="font-semibold">Kata sandi</label>
          <div className="relative mt-1.5">
            <input id="sandi" name="sandi" type={lihat ? "text" : "password"} autoComplete="current-password" required value={sandi} onChange={(e) => { setSandi(e.target.value); if (galat.sandi) setGalat((g) => ({ ...g, sandi: periksa(email, e.target.value).sandi })); }} aria-invalid={!!galat.sandi} aria-describedby="galat-sandi" className="h-12 w-full rounded-md border border-line-strong px-3.5 pr-12 focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag" />
            <button type="button" onClick={() => setLihat((v) => !v)} className="absolute right-1 top-1 grid size-10 place-items-center rounded text-ink-3 hover:text-ink" aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>
              {lihat ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </div>
          {galat.sandi && <p id="galat-sandi" role="alert" className="mt-1 text-sm font-semibold text-flag">{galat.sandi}</p>}
        </div>
        {hasil && !hasil.ok && <p role="alert" className="rounded-md bg-flag-tint px-3.5 py-2.5 text-sm font-semibold text-flag">{hasil.pesan}</p>}
        <button type="submit" disabled={sedang} className={tombol("kedua", "md", "w-full")}>
          {sedang && <Loader2 className="size-4 animate-spin" aria-hidden />} Masuk
        </button>
        <p className="text-sm text-ink-3">Akun desa dibuat oleh pendamping desa atau dinas PMD kabupaten.</p>
      </form>
    </div>
  );
}
