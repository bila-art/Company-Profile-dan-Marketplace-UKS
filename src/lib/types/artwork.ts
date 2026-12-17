// Tipe data karya, sesuai tabel artworks dan artwork_images

// Kategori preset (sesuai SRS)
export const CATEGORIES = ["Abstrak", "Figuratif", "Eksperimental", "Pemandangan", "Kriya"];

export type ArtworkStatus = "AVAILABLE" | "SOLD";

// Bentuk data mentah dari Supabase
export type ArtworkRow = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: number;
  weight_gram: number;
  status: ArtworkStatus;
  is_archived: boolean; // true = diarsipkan Admin (disembunyikan dari publik)
  artwork_images: { image_url: string; is_primary: boolean; sort_order: number }[];
};

// Satu baris keterangan dari kolom description, contoh: Tahun -> 2026
export type ArtworkDetailItem = { label: string; value: string };

// Data karya yang sudah diolah oleh CatalogService, siap ditampilkan
export type Artwork = {
  id: string;
  title: string;
  category: string;
  price: number;
  weight_gram: number;
  status: ArtworkStatus;
  held: boolean; // sedang ditahan pesanan yang belum dibayar (tampil "Pending")
  paid: boolean; // sudah dibeli lewat pesanan yang lunas
  isArchived: boolean; // diarsipkan Admin: tidak tampil di katalog dan tidak bisa dibeli
  artist: string;
  details: ArtworkDetailItem[];
  images: string[]; // gambar utama ada di urutan pertama
};

// ---------------------------------------------------------
// Panel Admin (Pertemuan 5)
// ---------------------------------------------------------

// Isian form tambah / ubah karya. Semua berupa teks seperti yang diketik Admin.
export type ArtworkFormValues = {
  title: string;
  category: string;
  price: string;
  weightGram: string;
  status: ArtworkStatus;
  artist: string; // Pembuat
  theme: string; // Tema
  year: string; // Tahun / tanggal pembuatan
  technique: string; // Teknik (dipakai filter katalog)
  size: string; // Ukuran
  meaning: string; // Makna
  note: string; // Deskripsi tambahan
};

// Satu foto di form. Foto lama punya id, foto baru punya path di Storage.
export type ArtworkImageInput = { id?: string; path?: string };

// Data yang dikirim form ke server
export type SaveArtworkInput = {
  id?: string; // kosong = tambah karya baru
  values: ArtworkFormValues;
  images: ArtworkImageInput[]; // urutan array = urutan tampil
  primaryIndex: number; // foto ke-berapa yang menjadi foto utama
};

// Foto yang sudah tersimpan, untuk form ubah karya
export type AdminImage = { id: string; url: string; isPrimary: boolean };

// Satu baris di tabel karya Admin
export type AdminArtwork = Artwork & {
  hasOrders: boolean; // sudah pernah masuk pesanan -> tidak boleh dihapus permanen
};

// Karya untuk form ubah
export type AdminArtworkEdit = {
  id: string;
  values: ArtworkFormValues;
  images: AdminImage[];
  hasOrders: boolean;
  isArchived: boolean; // karya sedang ada di Arsip Karya
};

// Hasil aksi Admin: error berisi pesan, atau null bila berhasil
export type AdminActionResult = { error: string | null; message?: string };

// Satu tiket unggah: browser mengirim file langsung ke Storage memakai token ini
export type UploadTicket = { path: string; token: string };

// Satu pesanan ringkas untuk daftar di dashboard
export type DashboardOrder = {
  code: string;
  status: string;
  recipient: string;
  total: number;
  itemCount: number;
  createdAt: string;
};

// Satu rentang grafik penjualan (7 hari / 30 hari / 12 bulan)
export type SalesSeries = {
  key: string;
  label: string;
  points: { label: string; value: number }[];
};

export type DashboardSummary = {
  totalRevenue: number; // total dana masuk dari pesanan lunas
  revenueThisMonth: number;
  revenueGrowth: number | null; // persen dibanding bulan lalu, null bila bulan lalu 0
  totalOrders: number; // semua pesanan selain yang dibatalkan
  ordersThisMonth: number;
  totalArtworks: number;
  availableArtworks: number;
  paidOrders: number; // pesanan sudah dibayar, belum dikemas
  awaitingProcess: DashboardOrder[]; // sudah dibayar / sedang dikemas
  recentOrders: DashboardOrder[];
  sales: SalesSeries[];
};
