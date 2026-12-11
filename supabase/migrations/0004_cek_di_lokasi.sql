-- Tanda "dicek di lokasi": dihitung di server dari jarak GPS warga ke titik
-- kegiatan (<= 300 m). Koordinat warga tidak pernah disimpan, hanya hasilnya.
alter table public.verifikasi add column if not exists di_lokasi boolean not null default false;

create or replace view public.verifikasi_publik
with (security_invoker = true) as
  select id, kegiatan_id, penilaian, catatan, foto, created_at, di_lokasi
  from public.verifikasi;

revoke all on public.verifikasi_publik from anon, authenticated;
grant select on public.verifikasi_publik to service_role;
