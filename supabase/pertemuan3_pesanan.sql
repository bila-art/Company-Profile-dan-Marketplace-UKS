-- =========================================================
-- Pertemuan 3: Pesanan
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya hak akses dan policy.
-- =========================================================

-- 1) Aktifkan RLS. Pembeli hanya boleh MEMBACA.
--    Menulis pesanan hanya lewat server (service_role), supaya harga tidak bisa dikarang dari browser.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select, insert, update, delete on public.orders, public.order_items to service_role;

-- 2) Pembeli hanya melihat pesanan MILIKNYA SENDIRI
drop policy if exists "Pembeli membaca pesanannya" on public.orders;
create policy "Pembeli membaca pesanannya"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

-- 3) Isi pesanan: boleh dibaca bila pesanannya milik pengguna yang login
drop policy if exists "Pembeli membaca isi pesanannya" on public.order_items;
create policy "Pembeli membaca isi pesanannya"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders
    where orders.id = order_items.order_id and orders.user_id = (select auth.uid())
  ));
