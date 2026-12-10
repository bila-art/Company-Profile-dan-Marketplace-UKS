-- =========================================================
-- Pertemuan 2: Katalog karya
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Tidak mengubah tabel/kolom, hanya menambah policy & data contoh.
-- =========================================================

-- 1) RLS: siapa saja boleh MEMBACA karya dan gambarnya.
--    Menulis belum dibuka: nanti khusus Admin (Pertemuan 5).
alter table public.artworks enable row level security;
alter table public.artwork_images enable row level security;
grant select on public.artworks, public.artwork_images to anon, authenticated;

drop policy if exists "Publik boleh membaca karya" on public.artworks;
create policy "Publik boleh membaca karya"
  on public.artworks for select using (true);

drop policy if exists "Publik boleh membaca gambar karya" on public.artwork_images;
create policy "Publik boleh membaca gambar karya"
  on public.artwork_images for select using (true);

-- 2) Data CONTOH 6 karya (hanya diisi bila tabel artworks masih kosong).
--    Nama seniman, harga, berat, teknik, dan makna masih karangan: ganti dengan data asli.
--    Format description: satu label per baris (Pembuat, Tema, Tahun, Teknik, Ukuran, Makna).
--    Teknik yang bisa difilter: Cat minyak di atas kanvas, Akrilik di atas kanvas,
--    Cat air, Arang, Media campuran.
with data (title, description, category, price, weight_gram, status, image_url) as (
  values
    ('Taman Biru',
     E'Pembuat: [Nama Seniman]\nTema: Alam dan masa kecil\nTahun: 2026\nTeknik: Akrilik di atas kanvas\nUkuran: 60 x 80 cm\nMakna: Ketenangan di antara hamparan bunga biru.',
     'Figuratif', 1250000, 3000, 'AVAILABLE', '/assets/painting-blue-flowers.jpg'),
    ('Setelah Hujan',
     E'Pembuat: [Nama Seniman]\nTema: Harapan\nTahun: 2026\nTeknik: Media campuran\nUkuran: 50 x 50 cm\nMakna: Langkah kecil setelah masa yang berat.',
     'Eksperimental', 1350000, 2000, 'AVAILABLE', '/assets/painting-raincoat.jpg'),
    ('Bukit Senja',
     E'Pembuat: [Nama Seniman]\nTema: Ranah Minang\nTahun: 2025\nTeknik: Cat minyak di atas kanvas\nUkuran: 50 x 70 cm\nMakna: Rindu kampung halaman saat sore tiba.',
     'Pemandangan', 1650000, 2500, 'AVAILABLE', '/assets/painting-hill.jpg'),
    ('Rambut Samudra',
     E'Pembuat: [Nama Seniman]\nTema: Imajinasi\nTahun: 2026\nTeknik: Akrilik di atas kanvas\nUkuran: 60 x 75 cm\nMakna: Pikiran yang luas dan bergelombang seperti laut.',
     'Abstrak', 2100000, 3000, 'AVAILABLE', '/assets/painting-orange-hair.jpg'),
    ('Burung Pagi',
     E'Pembuat: [Nama Seniman]\nTema: Kebebasan\nTahun: 2025\nTeknik: Cat air\nUkuran: 45 x 60 cm\nMakna: Semangat memulai hari.',
     'Abstrak', 1250000, 1800, 'SOLD', '/assets/painting-birds.jpg'),
    ('Kriya Ranah',
     E'Pembuat: [Nama Seniman]\nTema: Budaya\nTahun: 2026\nTeknik: Media campuran\nUkuran: 55 x 70 cm\nMakna: Merawat tradisi lewat tangan anak muda.',
     'Kriya', 1750000, 2500, 'AVAILABLE', '/assets/painting-outdoors.jpg')
),
karya_baru as (
  insert into public.artworks (title, description, category, price, weight_gram, status, created_at, updated_at)
  select title, description, category, price, weight_gram, status::public.artwork_status, now(), now()
  from data
  where not exists (select 1 from public.artworks)
  returning id, title
)
insert into public.artwork_images (artwork_id, image_url, is_primary, sort_order)
select karya_baru.id, data.image_url, true, 1
from karya_baru
join data using (title);
