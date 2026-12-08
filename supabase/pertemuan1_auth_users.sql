-- =========================================================
-- Pertemuan 1: Login (tabel users)
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya trigger, hak akses, dan index.
-- Syarat: kolom users.id bertipe uuid dan sama dengan auth.users.id
-- =========================================================

-- 1) Setiap ada akun baru di Supabase Auth, buat barisnya di public.users
create or replace function public.uks_buat_user_baru()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name, avatar_url, role, created_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    'BUYER', -- akun baru selalu pembeli
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists uks_on_auth_user_created on auth.users;
create trigger uks_on_auth_user_created
  after insert on auth.users
  for each row execute function public.uks_buat_user_baru();

-- 2) Isi baris untuk akun yang sudah ada sebelum trigger dibuat
insert into public.users (id, email, full_name, avatar_url, role, created_at)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'full_name', split_part(email, '@', 1)),
  raw_user_meta_data ->> 'avatar_url',
  'BUYER'::public.user_role,
  created_at
from auth.users
on conflict (id) do nothing;

-- 3) RLS: pengguna login hanya boleh MEMBACA barisnya sendiri.
--    Tidak boleh mengubah dari browser, supaya tidak ada yang menjadikan dirinya ADMIN.
alter table public.users enable row level security;
revoke insert, update, delete on public.users from anon, authenticated;
grant select on public.users to authenticated;

drop policy if exists "Pengguna membaca datanya sendiri" on public.users;
create policy "Pengguna membaca datanya sendiri"
  on public.users for select
  to authenticated
  using ((select auth.uid()) = id);

-- 4) Aturan bisnis: hanya boleh ada 1 akun ADMIN
create unique index if not exists uks_hanya_satu_admin
  on public.users (role)
  where role = 'ADMIN';

-- =========================================================
-- LANGKAH TERPISAH: menjadikan satu akun sebagai Admin Utama
-- 1. Supabase > Authentication > Users > Add user (centang Auto Confirm)
-- 2. Ganti email di bawah, hapus tanda "--", lalu jalankan baris itu saja
-- =========================================================
-- update public.users set role = 'ADMIN' where email = 'email-admin-kamu@contoh.com';
