-- =========================================================
-- Pertemuan 5: Panel Admin (CRUD karya & unggah foto)
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya bucket Storage, hak akses, dan policy.
-- Aman dijalankan berulang kali.
-- =========================================================

-- 1) Bucket Storage untuk foto karya.
--    public = true  -> foto bisa dibuka lewat URL tanpa login (katalog publik).
--    Batas 5 MB per foto dan hanya JPEG / PNG / WebP (dicek juga oleh Storage).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artwork-images',
  'artwork-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- 2) Policy Storage.
--    Baca : publik.
--    Tulis: hanya pengguna dengan role ADMIN.
--    (Server kita memakai kunci rahasia yang melewati RLS, jadi policy ini
--     adalah lapisan pengaman tambahan bila ada yang mencoba lewat browser.)
drop policy if exists "Publik boleh melihat foto karya" on storage.objects;
create policy "Publik boleh melihat foto karya"
  on storage.objects for select
  using (bucket_id = 'artwork-images');

drop policy if exists "Admin boleh mengunggah foto karya" on storage.objects;
create policy "Admin boleh mengunggah foto karya"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artwork-images'
    and exists (select 1 from public.users where users.id = (select auth.uid()) and users.role = 'ADMIN')
  );

drop policy if exists "Admin boleh mengubah foto karya" on storage.objects;
create policy "Admin boleh mengubah foto karya"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'artwork-images'
    and exists (select 1 from public.users where users.id = (select auth.uid()) and users.role = 'ADMIN')
  );

drop policy if exists "Admin boleh menghapus foto karya" on storage.objects;
create policy "Admin boleh menghapus foto karya"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'artwork-images'
    and exists (select 1 from public.users where users.id = (select auth.uid()) and users.role = 'ADMIN')
  );

-- 3) Tabel karya: publik hanya boleh MEMBACA (policy dari Pertemuan 2).
--    Menulis hanya lewat server (service_role) setelah role ADMIN diperiksa.
revoke insert, update, delete on public.artworks, public.artwork_images from anon, authenticated;
grant select, insert, update, delete on public.artworks, public.artwork_images to service_role;

-- 4) Server perlu membaca & menghapus isi keranjang saat karya dihapus,
--    dan membaca users/orders/payments untuk dashboard.
grant select, delete on public.cart_items to service_role;
grant select on public.users to service_role;
grant select on public.orders, public.order_items to service_role;

-- =========================================================
-- OPSIONAL: membersihkan data uji Pertemuan 2 (6 karya contoh).
-- Lebih mudah lewat panel Admin (tombol Hapus). Kalau mau lewat SQL,
-- jalankan HANYA bagian ini setelah yakin, dan hapus tanda komentarnya:
--
-- delete from public.cart_items where artwork_id in (
--   select id from public.artworks where description like '%[Nama Seniman]%'
--     and id not in (select artwork_id from public.order_items));
-- delete from public.artwork_images where artwork_id in (
--   select id from public.artworks where description like '%[Nama Seniman]%'
--     and id not in (select artwork_id from public.order_items));
-- delete from public.artworks where description like '%[Nama Seniman]%'
--   and id not in (select artwork_id from public.order_items);
--
-- Karya yang sudah pernah dipesan TIDAK ikut terhapus (aturan riwayat pesanan);
-- ubah statusnya lewat panel Admin.
-- =========================================================
