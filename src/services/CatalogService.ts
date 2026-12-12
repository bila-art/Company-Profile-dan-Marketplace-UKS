import { cacheLife, cacheTag } from "next/cache";
import { fetchArtworkById, fetchArtworks } from "@/gateways/SupabaseGateway";
import type { Artwork, ArtworkDetailItem, ArtworkRow } from "@/lib/types/artwork";

// =========================================================
// CatalogService: logika bisnis katalog karya.
// =========================================================

// Label yang dipakai di dalam kolom description, satu label per baris. Contoh:
//   Pembuat: Andi
//   Tahun: 2026
export const DETAIL_LABELS = ["Pembuat", "Tema", "Tahun", "Teknik", "Ukuran", "Makna", "Deskripsi"];
const DEFAULT_IMAGE = "/assets/uks-logo.jpg"; // dipakai bila karya belum punya gambar

// Pecah teks description menjadi daftar { label, value }
export function parseDescription(description: string): ArtworkDetailItem[] {
  const details: ArtworkDetailItem[] = [];

  for (const line of description.split("\n")) {
    const text = line.trim();
    if (!text) continue;

    const [first, ...rest] = text.split(":");
    const label = DETAIL_LABELS.find((item) => item.toLowerCase() === first.trim().toLowerCase());

    if (label && rest.length > 0) {
      details.push({ label, value: rest.join(":").trim() });
    } else if (details.length > 0) {
      // Baris tanpa label dianggap lanjutan baris sebelumnya
      details[details.length - 1].value += " " + text;
    } else {
      details.push({ label: "Deskripsi", value: text });
    }
  }
  return details;
}

// Ubah data mentah database menjadi data siap tampil
export function toArtwork(row: ArtworkRow): Artwork {
  const details = parseDescription(row.description ?? "");

  // Urutkan gambar: gambar utama dulu, lalu sesuai sort_order
  const images = [...row.artwork_images]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
    .map((image) => image.image_url);

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    weight_gram: row.weight_gram,
    status: row.status,
    artist: details.find((item) => item.label === "Pembuat")?.value ?? "Anggota UKS",
    details: details.filter((item) => item.label !== "Pembuat"),
    images: images.length > 0 ? images : [DEFAULT_IMAGE],
  };
}

// Karya untuk halaman Koleksi (hasil query disimpan beberapa menit).
// Hanya karya berstatus AVAILABLE yang tampil: karya yang diarsipkan Admin (status SOLD)
// atau sudah terjual tidak dipajang lagi. Karya yang dihapus otomatis tidak ada di database.
// Halaman detail (getArtworkById) tidak difilter, supaya pembeli tetap bisa membuka karya yang sudah dibelinya.
export async function getArtworks(): Promise<Artwork[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("artworks"); // Admin memanggil updateTag("artworks") supaya katalog langsung berubah

  const rows = await fetchArtworks();
  return rows.map(toArtwork).filter((artwork) => artwork.status === "AVAILABLE");
}

// Satu karya untuk halaman detail
export async function getArtworkById(id: string): Promise<Artwork | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("artworks");

  const row = await fetchArtworkById(id);
  return row ? toArtwork(row) : null;
}

// Tanpa cache: dipakai checkout, karena status karya harus yang paling baru.
// Id yang sama hanya dihitung sekali, id yang tidak ditemukan dilewati.
export async function getLatestArtworks(ids: string[]): Promise<Artwork[]> {
  const rows = await Promise.all([...new Set(ids)].map((id) => fetchArtworkById(id)));
  return rows.flatMap((row) => (row ? [toArtwork(row)] : []));
}

// Karya terbaru yang masih tersedia, untuk "Koleksi Pilihan" di Beranda
export async function getFeaturedArtworks(limit: number): Promise<Artwork[]> {
  const artworks = await getArtworks();
  return artworks.filter((artwork) => artwork.status === "AVAILABLE").slice(0, limit);
}
