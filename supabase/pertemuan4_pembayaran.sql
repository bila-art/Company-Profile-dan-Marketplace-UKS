-- =========================================================
-- Pertemuan 4: Pembayaran Midtrans
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya hak akses dan policy.
-- =========================================================

-- 1) Aktifkan RLS pada payments. Pembeli hanya boleh MEMBACA.
--    Menulis (simpan token, terima webhook) hanya lewat server (service_role).
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select on public.payments to authenticated;
grant select, insert, update, delete on public.payments to service_role;

-- 2) Pembeli hanya melihat pembayaran dari pesanannya sendiri
drop policy if exists "Pembeli membaca pembayarannya" on public.payments;
create policy "Pembeli membaca pembayarannya"
  on public.payments for select to authenticated
  using (exists (
    select 1 from public.orders
    where orders.id = payments.order_id and orders.user_id = (select auth.uid())
  ));

-- 3) Webhook mengubah artworks menjadi SOLD lewat server.
--    Pastikan service_role boleh membaca dan mengubah artworks.
grant select, update on public.artworks to service_role;
