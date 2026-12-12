# PANDUAN PROYEK: WEBSITE COMPANY PROFILE & MARKETPLACE UKM SENI (UKS) PNP

## 1. Konteks & Peran

- **Proyek:** Website Company Profile dan Marketplace Penjualan Karya Seni UKM Seni (UKS) Politeknik Negeri Padang.
- **Developer:** Mahasiswa semester 5 Prodi Teknologi Rekayasa Perangkat Lunak (Solo Full-Stack Developer).
- **Tujuan:** Proyek PBL (Project-Based Learning) dengan jadwal 6 pertemuan (7–18 Desember 2026).

## 2. Tech Stack & Arsitektur Wajib

- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS) di-deploy ke Vercel.
- **Database, Auth, Storage:** Supabase (`@supabase/ssr` untuk server & browser client).
- **Integrasi Pihak Ketiga:** Google OAuth (khusus pembeli), Midtrans Snap (Sandbox), RajaOngkir API (Starter).
- **Struktur Folder (Clean Architecture sesuai SRS):**
  - `src/app/` -> Routing, halaman UI, dan API Route Handlers (termasuk webhook Midtrans & RajaOngkir).
  - `src/components/` -> Komponen UI reusable (hasil adaptasi dari Figma Make).
  - `src/services/` -> Logika bisnis (`CatalogService`, `CartService`, `ContentService`, `ReportService`, `AuthService`, `AdminArtworkService`, `OrderService`, `PaymentService`, `ShippingService`).
  - `src/repositories/` atau `src/gateways/` -> Akses data & layanan eksternal (`SupabaseGateway`, `MidtransGateway`, `RajaOngkirGateway`).
  - `src/lib/` -> Konfigurasi client Supabase, helper format Rupiah, tipe data TypeScript.

## 3. Skema Database Final (Supabase - 10 Tabel & 3 Enum)

Jangan mengubah atau menambah tabel/kolom di luar skema ini:

- **Enums:**
  - `user_role`: `BUYER`, `ADMIN`
  - `order_status`: `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `COMPLETED`, `CANCELLED`
  - `artwork_status`: `AVAILABLE`, `SOLD`
- **Tabel:**
  1. `users` (`id`, `email`, `full_name`, `avatar_url`, `role`, `created_at`)
  2. `carts` (`id`, `user_id`, `created_at`)
  3. `cart_items` (`id`, `cart_id`, `artwork_id`, `added_at`)
  4. `artworks` (`id`, `title`, `description`, `category`, `price`, `weight_gram`, `status`, `created_at`, `updated_at`)
  5. `artwork_images` (`id`, `artwork_id`, `image_url`, `is_primary`, `sort_order`)
  6. `orders` (`id`, `user_id`, `order_code`, `status`, `recipient_name`, `phone`, `address`, `city_id`, `postal_code`, `courier`, `courier_service`, `subtotal`, `shipping_cost`, `total_amount`, `tracking_number`, `created_at`, `cancelled_at`)
  7. `order_items` (`id`, `order_id`, `artwork_id`, `price`, `weight_gram`)
  8. `payments` (`id`, `order_id`, `midtrans_order_id`, `transaction_id`, `payment_type`, `transaction_status`, `gross_amount`, `snap_token`, `notification_payload`, `paid_at`)
  9. `org_profile` (`id`, `name`, `about`, `vision`, `mission`, `email`, `phone`, `address`, `instagram`)
  10. `activities` (`id`, `title`, `description`, `image_url`, `activity_date`)

## 4. Aturan Bisnis Penting (Business Rules SRS)

- **Identitas Visual:** Clean, minimalist, dominan putih/terang, tanpa maskot. Pakai logo UKS, slogan _"UKS, satu keluarga"_, dan moto _"Dengan seni, berpikir akademis, bertindak profesional"_. Gaya bahasa antarmuka santai/kasual.
- **Karya Eksklusif:** Setiap karya hanya 1 unit (`AVAILABLE` atau `SOLD`). Kuantitas di keranjang selalu 1.
- **Kategori & Deskripsi:** `category` menggunakan preset (`Abstrak`, `Figuratif`, `Eksperimental`, `Pemandangan`, `Kriya`). Detail pembuat karya, tema, tahun, ukuran, dan makna digabung terstruktur dengan label di dalam kolom `description`.
- **Harga & Ongkir:** Harga ditetapkan seniman dan sudah termasuk biaya packing kayu (tidak ada biaya packing terpisah). Ongkir RajaOngkir dihitung murni dari total `weight_gram`.
- **Informasi Wajib:** Tampilkan info statis estimasi pengemasan maks. 2 hari kerja dan pemberitahuan _"Sedang Dipamerkan - Pengiriman Ditunda"_ pada detail karya & checkout.
- **Admin & Bagi Hasil:** Hanya 1 akun Admin Utama (`role = ADMIN`). Rekap Dana Usaha menampilkan total penjualan lunas tanpa menghitung bagi hasil 30/40/30 (dilakukan manual oleh Bendahara). Karya yang sudah masuk `order_items` tidak boleh dihapus permanen (cukup ubah status).

## 5. Gaya Koding & Penjelasan Wajib (ATURAN KETAT)

1. **Gaya Mahasiswa Semester 5:** Tulis kode yang bersih, lugas, dan mudah dipahami. Hindari _over-engineering_, abstraksi rumit, atau _pattern_ tingkat lanjut yang sulit dijelaskan saat sidang PBL.
2. **Komentar Bahasa Indonesia:** Berikan komentar singkat berbahasa Indonesia pada bagian logika penting (query Supabase, validasi, perhitungan ongkir, webhook).
3. **Penjelasan Terstruktur di Akhir Setiap Tugas:** Setiap kali selesai membuat/mengubah kode, WAJIB jelaskan dengan format:
   - **File yang Dibuat/Diubah:** Daftar file dan fungsi singkatnya.
   - **Alur Kerja Kode:** Penjelasan alur logika dari awal sampai akhir dengan bahasa sederhana.
   - **Bekal Presentasi Dosen:** 2–3 poin teknis penting yang kemungkinan ditanyakan dosen penguji terkait bagian tersebut.

## 6. Aturan Git & GitHub

- **Dilarang Commit/Push Otomatis:** Jangan pernah menjalankan perintah `git commit` atau `git push`. Seluruh proses staging, commit, dan push ke GitHub akan dilakukan secara manual oleh saya setelah meninjau kode.

## 7. Referensi Desain UI/UX (`figma-reference/`)

- **Hanya Bahan Referensi:** Folder `figma-reference/` berisi hasil ekspor kode mentah dari Figma Make yang hanya digunakan sebagai acuan desain visual (warna, tata letak, tipografi, dan komponen UI).
- **Dilarang Menjalankan atau Mengimpor Langsung:** Jangan pernah menjalankan file di dalam `figma-reference/`, jangan menyalin mentah-mentah tanpa penyesuaian, dan jangan mengimpor komponen dari folder tersebut ke dalam `src/`.
- **Cara Adaptasi:** Setiap membangun halaman atau komponen baru, baca desain dari `figma-reference/`, lalu tulis ulang komponennya secara bersih ke dalam `src/components/` atau `src/app/` sesuai struktur Next.js App Router, Tailwind CSS, dan aturan gaya kode proyek ini.
