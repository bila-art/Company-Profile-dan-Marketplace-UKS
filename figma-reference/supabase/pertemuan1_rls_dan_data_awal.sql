-- =========================================================
-- Pertemuan 1: RLS baca-publik + data awal Company Profile
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya menambah policy & data.
-- =========================================================

-- 1) Aktifkan Row Level Security (RLS)
alter table public.org_profile enable row level security;
alter table public.activities enable row level security;

-- 2) Siapa saja (termasuk pengunjung tanpa login) boleh MEMBACA
--    Menulis (insert/update/delete) belum dibuka: nanti khusus Admin.
create policy "Publik boleh membaca profil organisasi"
  on public.org_profile for select
  using (true);

create policy "Publik boleh membaca kegiatan"
  on public.activities for select
  using (true);

-- 3) Data awal profil organisasi (ganti kontak dengan data asli UKS)
insert into public.org_profile (name, about, vision, mission, email, phone, address, instagram)
values (
  'UKM Seni Politeknik Negeri Padang',
  'UKM Seni Politeknik Negeri Padang adalah wadah mahasiswa untuk berkarya, bertumbuh, dan tampil. Karya kami mencakup lukisan, kriya, tari tradisional Minangkabau, musik, dan pantomim.',
  'Menjadi wadah seni mahasiswa yang profesional, dikenal luas, dan mampu menghidupkan karya seni lewat ruang digital yang elegan dan terpercaya.',
  'Mendukung seniman mahasiswa, memperkenalkan karya, menyediakan penjualan daring yang aman, dan membangun Dana Usaha UKS yang berkelanjutan.',
  'email-uks@contoh.com',
  '081200000000',
  'Kampus Politeknik Negeri Padang, Limau Manis, Padang, Sumatera Barat',
  '@username_ig_uks'
);

-- 4) Data awal 6 kegiatan (gambar memakai file di folder public/assets)
insert into public.activities (title, description, image_url, activity_date)
values
  ('Pameran Karya: Ruang Ranah', 'Pameran karya seni mahasiswa yang membawa cerita Ranah Minang ke ruang hari ini.', '/assets/event-campus-gallery.png', '2026-12-15'),
  ('Malam Apresiasi Seni UKS', 'Satu malam untuk menikmati tari, musik, pantomim, dan karya visual teman-teman UKS.', '/assets/dance-stage.jpg', '2027-01-09'),
  ('Lokakarya Sketsa Bareng', 'Sesi santai belajar menangkap suasana kampus lewat garis, bentuk, dan warna.', '/assets/painting-outdoors.jpg', '2027-01-18'),
  ('Pentas Tari Warna Minang', 'Pertunjukan tari yang merayakan energi muda dan kekayaan gerak Minangkabau.', '/assets/minang-dance.jpg', '2026-10-22'),
  ('UKS Acoustic Afternoon', 'Sore akustik santai dengan lagu-lagu pilihan dari musisi mahasiswa UKS.', '/assets/guitarist.jpg', '2026-09-30'),
  ('Panggung Ekspresi Mahasiswa', 'Panggung terbuka untuk pantomim, musik, tari, dan ekspresi kreatif mahasiswa.', '/assets/mime.jpg', '2026-08-12');
