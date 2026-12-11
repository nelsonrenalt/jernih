-- Sidik visual foto bukti (dHash 64 bit, heksadesimal) untuk mendeteksi foto
-- yang dipakai ulang di kegiatan lain.
alter table public.kabar_kegiatan add column if not exists sidik_foto text;
create index if not exists kabar_sidik_idx on public.kabar_kegiatan(sidik_foto) where sidik_foto is not null;
