-- Jernih: skema awal
-- Semua tabel memakai RLS. Pembacaan publik hanya lewat kolom yang aman;
-- penulisan dilakukan dari server (server action) setelah validasi.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Desa
-- ---------------------------------------------------------------------------
create table if not exists public.desa (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  nama          text not null,
  kecamatan     text not null,
  kabupaten     text not null,
  provinsi      text not null,
  kepala_desa   text not null,
  penduduk      integer not null default 0,
  luas_km2      numeric(8,2) not null default 0,
  lat           double precision not null,
  lng           double precision not null,
  tahun         integer not null default 2026,
  apbdes_terbit date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profil perangkat desa (terhubung ke auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.perangkat (
  id         uuid primary key references auth.users(id) on delete cascade,
  desa_id    uuid not null references public.desa(id) on delete cascade,
  nama       text not null,
  jabatan    text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Pos anggaran APBDes
-- jenis: pendapatan | belanja | pembiayaan
-- kategori: kode sumber (dd, add, bhp, pades, bankeu) atau bidang (1..5)
-- ---------------------------------------------------------------------------
create table if not exists public.anggaran (
  id         uuid primary key default gen_random_uuid(),
  desa_id    uuid not null references public.desa(id) on delete cascade,
  tahun      integer not null default 2026,
  jenis      text not null check (jenis in ('pendapatan','belanja','pembiayaan')),
  kategori   text not null,
  uraian     text not null,
  anggaran   bigint not null check (anggaran >= 0),
  realisasi  bigint not null default 0 check (realisasi >= 0),
  urutan     integer not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists anggaran_desa_idx on public.anggaran(desa_id, tahun);

-- ---------------------------------------------------------------------------
-- Kegiatan (proyek fisik / non-fisik)
-- ---------------------------------------------------------------------------
create table if not exists public.kegiatan (
  id             uuid primary key default gen_random_uuid(),
  desa_id        uuid not null references public.desa(id) on delete cascade,
  bidang         smallint not null check (bidang between 1 and 5),
  nama           text not null,
  deskripsi      text not null default '',
  lokasi         text not null default '',
  lat            double precision,
  lng            double precision,
  volume         numeric(12,2),
  satuan         text,
  jenis_standar  text,           -- kunci pembanding harga satuan, mis. 'jalan_rabat_beton'
  anggaran       bigint not null check (anggaran >= 0),
  dana_cair      bigint not null default 0 check (dana_cair >= 0),
  progres        smallint not null default 0 check (progres between 0 and 100),
  sumber_dana    text not null default 'Dana Desa',
  pelaksana      text not null default 'TPK Desa',
  mulai          date,
  target_selesai date,
  status         text not null default 'rencana' check (status in ('rencana','berjalan','selesai')),
  foto_sampul    text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists kegiatan_desa_idx on public.kegiatan(desa_id);

-- Catatan perkembangan kegiatan (oleh perangkat desa)
create table if not exists public.kabar_kegiatan (
  id          uuid primary key default gen_random_uuid(),
  kegiatan_id uuid not null references public.kegiatan(id) on delete cascade,
  tanggal     date not null default current_date,
  progres     smallint not null check (progres between 0 and 100),
  dana_cair   bigint not null default 0,
  catatan     text not null,
  foto        text,
  oleh        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists kabar_kegiatan_idx on public.kabar_kegiatan(kegiatan_id, tanggal desc);

-- Verifikasi warga di lapangan
create table if not exists public.verifikasi (
  id          uuid primary key default gen_random_uuid(),
  kegiatan_id uuid not null references public.kegiatan(id) on delete cascade,
  penilaian   text not null check (penilaian in ('sesuai','belum_sesuai','tidak_ditemukan')),
  catatan     text not null default '',
  foto        text,
  sidik       text not null,     -- hash perangkat+kegiatan, mencegah suara ganda (tidak pernah ditampilkan)
  created_at  timestamptz not null default now(),
  unique (kegiatan_id, sidik)
);
create index if not exists verifikasi_kegiatan_idx on public.verifikasi(kegiatan_id);

-- ---------------------------------------------------------------------------
-- Laporan & pertanyaan warga
-- ---------------------------------------------------------------------------
create table if not exists public.laporan (
  id           uuid primary key default gen_random_uuid(),
  kode         text not null unique,
  desa_id      uuid not null references public.desa(id) on delete cascade,
  kegiatan_id  uuid references public.kegiatan(id) on delete set null,
  kategori     text not null check (kategori in ('pertanyaan','kejanggalan','kualitas','usulan')),
  judul        text not null,
  isi          text not null,
  foto         text,
  anonim       boolean not null default true,
  nama_tampil  text,             -- hanya terisi bila pelapor tidak anonim
  status       text not null default 'diterima' check (status in ('diterima','diproses','ditanggapi','selesai')),
  created_at   timestamptz not null default now(),
  ditanggapi_at timestamptz
);
create index if not exists laporan_desa_idx on public.laporan(desa_id, created_at desc);

-- Kontak pelapor dipisah: tidak pernah bisa dibaca publik
create table if not exists public.laporan_kontak (
  laporan_id uuid primary key references public.laporan(id) on delete cascade,
  nama       text,
  kontak     text
);

create table if not exists public.tanggapan (
  id         uuid primary key default gen_random_uuid(),
  laporan_id uuid not null references public.laporan(id) on delete cascade,
  isi        text not null,
  oleh       text not null,
  jabatan    text not null,
  created_at timestamptz not null default now()
);
create index if not exists tanggapan_laporan_idx on public.tanggapan(laporan_id, created_at);

-- ---------------------------------------------------------------------------
-- Pembatas laju sederhana untuk aksi publik
-- ---------------------------------------------------------------------------
create table if not exists public.jejak_aksi (
  id         bigserial primary key,
  kunci      text not null,
  created_at timestamptz not null default now()
);
create index if not exists jejak_aksi_idx on public.jejak_aksi(kunci, created_at desc);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.desa            enable row level security;
alter table public.perangkat       enable row level security;
alter table public.anggaran        enable row level security;
alter table public.kegiatan        enable row level security;
alter table public.kabar_kegiatan  enable row level security;
alter table public.verifikasi      enable row level security;
alter table public.laporan         enable row level security;
alter table public.laporan_kontak  enable row level security;
alter table public.tanggapan       enable row level security;
alter table public.jejak_aksi      enable row level security;

-- Data anggaran adalah informasi publik
drop policy if exists "publik baca desa" on public.desa;
create policy "publik baca desa" on public.desa for select using (true);
drop policy if exists "publik baca anggaran" on public.anggaran;
create policy "publik baca anggaran" on public.anggaran for select using (true);
drop policy if exists "publik baca kegiatan" on public.kegiatan;
create policy "publik baca kegiatan" on public.kegiatan for select using (true);
drop policy if exists "publik baca kabar" on public.kabar_kegiatan;
create policy "publik baca kabar" on public.kabar_kegiatan for select using (true);
drop policy if exists "publik baca tanggapan" on public.tanggapan;
create policy "publik baca tanggapan" on public.tanggapan for select using (true);
drop policy if exists "publik baca laporan" on public.laporan;
create policy "publik baca laporan" on public.laporan for select using (true);

-- Perangkat hanya dapat membaca profilnya sendiri
drop policy if exists "perangkat baca diri" on public.perangkat;
create policy "perangkat baca diri" on public.perangkat for select using (auth.uid() = id);

-- verifikasi, laporan_kontak, jejak_aksi: tanpa policy = tertutup untuk anon/authenticated.
-- Ringkasan verifikasi dibaca lewat view tanpa kolom sidik.
create or replace view public.verifikasi_publik
with (security_invoker = true) as
  select id, kegiatan_id, penilaian, catatan, foto, created_at
  from public.verifikasi;

-- ---------------------------------------------------------------------------
-- Hak akses (lapisan kedua di atas RLS)
-- Aplikasi membaca dan menulis hanya dari server dengan service_role setelah
-- validasi. Kunci anon yang ada di browser tidak diberi akses tabel apa pun,
-- sehingga tidak bisa dipakai untuk menyedot atau mengubah data langsung.
-- ---------------------------------------------------------------------------
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

grant usage on schema public to service_role;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- ---------------------------------------------------------------------------
-- Storage: foto bukti
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bukti', 'bukti', true, 5242880, array['image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Tidak ada policy insert/update/delete di storage.objects untuk anon/authenticated:
-- unggahan hanya lewat server setelah foto dibersihkan dari metadata (EXIF/GPS).
