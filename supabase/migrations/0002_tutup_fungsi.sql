-- Fungsi pembantu bawaan (event trigger pengaktif RLS otomatis) tidak perlu
-- bisa dipanggil lewat API oleh pengunjung maupun pengguna yang masuk.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
