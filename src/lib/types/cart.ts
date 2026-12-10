import type { Artwork, ArtworkRow } from "./artwork";

// Satu baris cart_items beserta karyanya, persis dari database
export type CartItemRow = { id: string; artworks: ArtworkRow | null };

// Isi keranjang yang sudah siap ditampilkan
export type CartItem = { id: string; artwork: Artwork };
