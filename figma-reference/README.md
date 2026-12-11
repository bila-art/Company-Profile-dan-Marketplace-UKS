# Website UKS Politeknik Negeri Padang

Company Profile & Marketplace karya seni UKM Seni (UKS) PNP.
Next.js (App Router, TypeScript, Tailwind CSS) + Supabase.

## Menjalankan di komputer lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev
```

Buka http://localhost:3000

## Struktur folder (Clean Architecture)

```
src/
├── app/          # Routing, halaman, API Route Handlers
├── components/   # Komponen UI reusable (layout/, ui/)
├── services/     # Logika bisnis
├── gateways/     # Akses Supabase, Midtrans, RajaOngkir
├── lib/          # Client Supabase & helper (formatRupiah)
└── types/        # Tipe TypeScript (database.types.ts)
```
