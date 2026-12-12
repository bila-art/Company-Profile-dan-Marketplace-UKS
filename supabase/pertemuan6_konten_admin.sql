-- =========================================================
-- Pertemuan 6: Kelola Event, Kelola Konten, dan Pengaturan (Admin)
-- Jalankan di Supabase Dashboard > SQL Editor.
-- TIDAK menambah / mengubah tabel maupun kolom, hanya hak akses.
-- Aman dijalankan berulang kali.
-- =========================================================

-- Publik (anon & authenticated) hanya boleh MEMBACA org_profile dan activities
-- (policy select dari Pertemuan 1). Menulis hanya lewat server (service_role)
-- setelah role ADMIN diperiksa di ContentService.
revoke insert, update, delete on public.org_profile, public.activities from anon, authenticated;
grant select, insert, update, delete on public.org_profile, public.activities to service_role;

-- Poster kegiatan disimpan di bucket 'artwork-images' (folder activities/),
-- jadi policy Storage dari Pertemuan 5 (baca publik, tulis hanya ADMIN) sudah berlaku.
