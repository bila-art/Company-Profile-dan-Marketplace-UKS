-- =========================================================
-- Evaluasi: pisahkan "arsip" dari "status transaksi" karya
-- Jalankan di Supabase Dashboard > SQL Editor. Aman dijalankan berulang kali.
-- Tidak mengubah enum maupun kolom yang sudah ada; hanya MENAMBAH satu kolom.
--
-- Masalah sekarang:
--   Enum artwork_status hanya punya AVAILABLE dan SOLD, jadi "diarsipkan" ditandai
--   dengan status SOLD. Akibatnya arsip dan status terjual saling menimpa:
--   karya yang sudah terjual (lunas) tidak bisa diarsipkan, dan karya yang
--   diarsipkan lalu diaktifkan lagi selalu kembali menjadi AVAILABLE.
--
-- Solusi: satu kolom penanda arsip, artworks.is_archived (boolean).
--   Kolom status tetap berarti status transaksi (AVAILABLE / SOLD).
-- =========================================================

-- 1) Kolom penanda arsip. Karya yang sudah ada otomatis "aktif" (false).
alter table public.artworks
  add column if not exists is_archived boolean not null default false;

-- 2) Pindahkan data lama: cara lama menandai arsip = status SOLD tanpa pesanan lunas.
--    Karya SOLD yang punya pesanan lunas adalah karya terjual sungguhan, jadi tetap aktif.
--    Kolom status tidak diubah, jadi tampilan katalog sama persis seperti sebelumnya.
update public.artworks a
set is_archived = true
where a.status = 'SOLD'
  and a.is_archived = false
  and not exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.artwork_id = a.id
      and o.status in ('PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED')
  );

-- Catatan: policy RLS "Publik boleh membaca karya" sengaja TIDAK diubah.
-- Riwayat pesanan pembeli masih perlu membaca data karya yang sudah diarsipkan.
-- Karya arsip disembunyikan oleh kode (CatalogService), bukan oleh RLS.
