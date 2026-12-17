import {
  deleteCartItem,
  fetchCartId,
  fetchCartItems,
  insertCart,
  insertCartItem,
} from "@/gateways/SupabaseGateway";
import type { CartItem } from "@/lib/types/cart";
import { getLatestArtworks, toArtwork, withOrderStatus } from "./CatalogService";

// =========================================================
// CartService: aturan keranjang belanja.
// - Setiap pembeli punya 1 keranjang.
// - Karya hanya 1 unit, jadi tidak ada jumlah dan tidak boleh dobel.
// - Karya yang sudah terjual, sedang pending, atau diarsipkan tidak bisa dimasukkan.
// Data keranjang tidak di-cache karena berbeda untuk tiap pembeli.
// =========================================================

export async function getCart(userId: string): Promise<CartItem[]> {
  const cartId = await fetchCartId(userId);
  if (!cartId) return []; // belum pernah memasukkan apa pun

  const rows = await fetchCartItems(cartId);
  const items = rows.flatMap((row) => (row.artworks ? [{ id: row.id, artwork: toArtwork(row.artworks) }] : []));

  // Tandai karya yang sudah terjual / sedang pending
  const latest = await withOrderStatus(items.map((item) => item.artwork));
  return items.map((item, index) => ({ ...item, artwork: latest[index] }));
}

// Id karya yang sedang ada di keranjang pembeli (untuk menandai tombol "Sudah di Keranjang")
export async function getCartArtworkIds(userId: string): Promise<string[]> {
  const items = await getCart(userId);
  return items.map((item) => item.artwork.id);
}

// Mengembalikan pesan error, atau null bila berhasil
export async function addToCart(userId: string, artworkId: string): Promise<string | null> {
  // Status dicek langsung ke database, siapa tahu karyanya baru saja terjual
  const [artwork] = await getLatestArtworks([artworkId]);
  if (!artwork) return "Karya tidak ditemukan.";
  if (artwork.isArchived) return "Karya ini sudah tidak tersedia."; // diarsipkan Admin
  if (artwork.status !== "AVAILABLE") return "Yah, karya ini sudah terjual.";
  if (artwork.held) return "Karya ini sedang menunggu pembayaran dari sebuah pesanan.";

  // Keranjang dibuat saat pertama kali dipakai
  const cartId = (await fetchCartId(userId)) ?? (await insertCart(userId));
  if (!cartId) return "Keranjang gagal dibuat. Coba lagi, ya.";

  // Sudah ada di keranjang: tidak perlu ditambah lagi
  const items = await fetchCartItems(cartId);
  if (items.some((item) => item.artworks?.id === artworkId)) return null;

  const success = await insertCartItem(cartId, artworkId);
  return success ? null : "Gagal memasukkan ke keranjang. Coba lagi, ya.";
}

// Dipakai setelah pesanan dibuat
export async function removeArtworksFromCart(userId: string, artworkIds: string[]): Promise<void> {
  const cartId = await fetchCartId(userId);
  if (!cartId) return;

  const items = await fetchCartItems(cartId);
  for (const item of items) {
    if (item.artworks && artworkIds.includes(item.artworks.id)) await deleteCartItem(cartId, item.id);
  }
}

export async function removeFromCart(userId: string, itemId: string): Promise<void> {
  const cartId = await fetchCartId(userId);
  if (cartId) await deleteCartItem(cartId, itemId);
}
