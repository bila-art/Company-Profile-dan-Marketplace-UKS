-- =========================================================
-- Pertemuan 3: Keranjang belanja
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya hak akses dan policy.
-- =========================================================

-- 1) Aktifkan RLS. Pengunjung (anon) tidak boleh menyentuh keranjang sama sekali.
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
revoke all on public.carts, public.cart_items from anon, authenticated;
grant select, insert on public.carts to authenticated;
grant select, insert, delete on public.cart_items to authenticated;

-- 2) Pembeli hanya boleh melihat dan membuat keranjang MILIKNYA SENDIRI
drop policy if exists "Pembeli membaca keranjangnya" on public.carts;
create policy "Pembeli membaca keranjangnya"
  on public.carts for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Pembeli membuat keranjangnya" on public.carts;
create policy "Pembeli membuat keranjangnya"
  on public.carts for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- 3) Isi keranjang: boleh diakses bila keranjangnya milik pengguna yang login
drop policy if exists "Pembeli membaca isi keranjangnya" on public.cart_items;
create policy "Pembeli membaca isi keranjangnya"
  on public.cart_items for select to authenticated
  using (exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id and carts.user_id = (select auth.uid())
  ));

drop policy if exists "Pembeli menambah isi keranjangnya" on public.cart_items;
create policy "Pembeli menambah isi keranjangnya"
  on public.cart_items for insert to authenticated
  with check (exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id and carts.user_id = (select auth.uid())
  ));

drop policy if exists "Pembeli menghapus isi keranjangnya" on public.cart_items;
create policy "Pembeli menghapus isi keranjangnya"
  on public.cart_items for delete to authenticated
  using (exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id and carts.user_id = (select auth.uid())
  ));
