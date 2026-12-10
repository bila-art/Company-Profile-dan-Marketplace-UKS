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
  artist: string;
  details: ArtworkDetailItem[];
  images: string[]; // gambar utama ada di urutan pertama
};
