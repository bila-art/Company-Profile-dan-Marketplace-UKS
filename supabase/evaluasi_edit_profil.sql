-- =========================================================
-- Evaluasi: Edit Profil pembeli
-- Jalankan di Supabase Dashboard > SQL Editor. Aman dijalankan berulang kali.
-- Tidak mengubah tabel/kolom.
-- =========================================================

-- Server (service_role) boleh mengubah baris users setelah kode memastikan
-- yang diubah adalah baris milik pengguna yang sedang login.
-- Pembeli sendiri TETAP tidak bisa mengubah tabel users dari browser (RLS Pertemuan 1).
-- Kode hanya mengubah full_name dan avatar_url; kolom email tidak pernah diubah.
grant select, update on public.users to service_role;
