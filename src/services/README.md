# services (Logika Bisnis)

Berisi aturan bisnis aplikasi. Service **tidak** memanggil Supabase secara langsung, tetapi lewat `gateways`.

Status file:
- [x] `ContentService.ts` – profil organisasi & galeri kegiatan (Pertemuan 1)
- [x] `AuthService.ts` – login Google pembeli & login Admin (Pertemuan 1)
- [x] `CatalogService.ts` – katalog, pencarian, filter karya (Pertemuan 2)
- [x] `CartService.ts` – keranjang belanja (Pertemuan 3)
- [x] `ShippingService.ts` – cek ongkir RajaOngkir (Pertemuan 3)
- [x] `OrderService.ts` – membuat & melihat pesanan (Pertemuan 3)
- [x] `PaymentService.ts` – pembayaran Midtrans & webhook (Pertemuan 4)
- [x] `AdminArtworkService.ts` – kelola karya & foto oleh Admin (Pertemuan 5)
- [ ] `ReportService.ts` – rekap Dana Usaha (Pertemuan 6)
