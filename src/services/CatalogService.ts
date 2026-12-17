import { cacheLife, cacheTag, io } from "next/cache";
import { PAYMENT_WINDOW_HOURS } from "@/gateways/MidtransGateway";
import { fetchArtworkById, fetchArtworks, fetchHeldArtworkIds, fetchPaidArtworkIds } from "@/gateways/SupabaseGateway";
import { hasSecretKey } from "@/lib/supabase/admin";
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
    held: false, // diisi withOrderStatus()
    paid: false,
    isArchived: row.is_archived === true,
    artist: details.find((item) => item.label === "Pembuat")?.value ?? "Anggota UKS",
    details: details.filter((item) => item.label !== "Pembuat"),
    images: images.length > 0 ? images : [DEFAULT_IMAGE],
  };
}

// Tambahkan status terbaru dari tabel pesanan. Sengaja TANPA cache, supaya karya yang baru
// dipesan / dibayar / dibatalkan langsung berubah labelnya.
// - Ada di pesanan lunas          -> paid, status SOLD
// - Ada di pesanan menunggu bayar -> held. Batal atau lewat batas waktu bayar = terbuka lagi
export async function withOrderStatus(artworks: Artwork[]): Promise<Artwork[]> {
  if (artworks.length === 0 || !hasSecretKey()) return artworks;
  await io(); // dijalankan saat ada request, bukan saat prerender

  const ids = artworks.map((artwork) => artwork.id);
  const since = new Date(Date.now() - PAYMENT_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
  const [heldIds, paidIds] = await Promise.all([fetchHeldArtworkIds(ids, since), fetchPaidArtworkIds(ids)]);

  return artworks.map((artwork) => {
    const paid = paidIds.includes(artwork.id);
    const status = paid ? "SOLD" : artwork.status;
    return { ...artwork, paid, status, held: status === "AVAILABLE" && heldIds.includes(artwork.id) };
  });
}

// Data karyanya sendiri (judul, harga, foto) disimpan beberapa menit
async function getCachedArtworks(): Promise<Artwork[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("artworks"); // Admin memanggil updateTag("artworks") supaya katalog langsung berubah

  const rows = await fetchArtworks();
  return rows.map(toArtwork);
}

// Karya untuk halaman Koleksi: semua karya yang AKTIF (tidak diarsipkan Admin).
// Karya aktif tetap tampil apa pun status transaksinya (Tersedia, Pending, atau Terjual),
// hanya badge-nya yang berbeda. Karya yang diarsipkan tidak dipajang sama sekali.
export async function getArtworks(): Promise<Artwork[]> {
  const artworks = await withOrderStatus(await getCachedArtworks());
  return artworks.filter((artwork) => !artwork.isArchived);
}

async function getCachedArtwork(id: string): Promise<Artwork | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("artworks");

  const row = await fetchArtworkById(id);
  return row ? toArtwork(row) : null;
}

// Satu karya untuk halaman detail dan sertifikat. Karya yang diarsipkan dianggap tidak ada (404),
// supaya tidak bisa dibuka lewat alamat langsung. Karya terjual tetap bisa dibuka.
export async function getArtworkById(id: string): Promise<Artwork | null> {
  const artwork = await getCachedArtwork(id);
  if (!artwork || artwork.isArchived) return null;
  return (await withOrderStatus([artwork]))[0];
}

// Tanpa cache: dipakai checkout, karena status karya harus yang paling baru.
// Id yang sama hanya dihitung sekali, id yang tidak ditemukan dilewati.
export async function getLatestArtworks(ids: string[]): Promise<Artwork[]> {
  const rows = await Promise.all([...new Set(ids)].map((id) => fetchArtworkById(id)));
  return withOrderStatus(rows.flatMap((row) => (row ? [toArtwork(row)] : [])));
}

// Karya terbaru yang masih tersedia, untuk "Koleksi Pilihan" di Beranda
export async function getFeaturedArtworks(limit: number): Promise<Artwork[]> {
  const artworks = await getArtworks();
  return artworks.filter((artwork) => artwork.status === "AVAILABLE" && !artwork.held).slice(0, limit);
}
