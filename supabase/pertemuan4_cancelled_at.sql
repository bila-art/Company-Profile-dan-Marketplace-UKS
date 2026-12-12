-- =========================================================
-- Pertemuan 4: waktu pembatalan pesanan
-- Menambah kolom orders.cancelled_at (boleh kosong).
-- Sudah dijalankan lewat migrasi "orders_add_cancelled_at".
-- Aman dijalankan ulang.
-- =========================================================
alter table public.orders add column if not exists cancelled_at timestamptz;
