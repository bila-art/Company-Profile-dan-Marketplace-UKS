import { fetchOrders, insertOrder } from "@/gateways/SupabaseGateway";
import { hasSecretKey } from "@/lib/supabase/admin";
import type { NewOrderInput, Order } from "@/lib/types/order";
import { removeArtworksFromCart } from "./CartService";
import { getLatestArtworks } from "./CatalogService";
import { getShippingOptions } from "./ShippingService";

// =========================================================
// OrderService: aturan membuat dan melihat pesanan.
// - Harga, berat, dan ongkir selalu dihitung ulang di server.
// - Pesanan baru berstatus PENDING (menunggu pembayaran, Pertemuan 4).
// - Karya baru ditandai SOLD setelah pembayaran lunas, bukan saat dipesan.
// =========================================================

export type CreateOrderResult = { orderCode: string; error: null } | { orderCode: null; error: string };

// Contoh: UKS-20261211-4F9A1C
function makeOrderCode(): string {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const random = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `UKS-${date}-${random}`;
}

export async function createOrder(userId: string, input: NewOrderInput): Promise<CreateOrderResult> {
  const fail = (error: string): CreateOrderResult => ({ orderCode: null, error });

  if (!hasSecretKey()) return fail("Pesanan belum bisa disimpan karena SUPABASE_SECRET_KEY belum diisi.");

  // 1) Validasi isian
  const recipientName = input.recipientName.trim();
  const phone = input.phone.trim();
  const address = input.address.trim();
  if (!recipientName || !phone || !address || !/^\d{5}$/.test(input.postalCode.trim())) {
    return fail("Alamat pengirimannya belum lengkap.");
  }

  // 2) Ambil karya terbaru dari database: harus ada dan belum terjual
  const ids = [...new Set(input.artworkIds)];
  const artworks = await getLatestArtworks(ids);
  if (ids.length === 0 || artworks.length !== ids.length) return fail("Ada karya yang tidak ditemukan.");
  if (artworks.some((artwork) => artwork.status !== "AVAILABLE")) {
    return fail("Yah, ada karya yang baru saja terjual. Muat ulang halaman, ya.");
  }

  // 3) Tanya ulang ongkir ke RajaOngkir, lalu cocokkan dengan layanan yang dipilih pembeli
  const shipping = await getShippingOptions(input.districtId, ids);
  if (shipping.error) return fail(shipping.error);
  const option = shipping.options.find(
    (item) => item.code === input.courier && item.service === input.courierService
  );
  if (!option) return fail("Layanan kirim itu sudah tidak tersedia. Pilih yang lain, ya.");

  // 4) Hitung total. Packing kayu sudah termasuk harga karya
  const subtotal = artworks.reduce((total, artwork) => total + artwork.price, 0);

  const orderId = crypto.randomUUID();
  const orderCode = makeOrderCode();
  const saved = await insertOrder(
    {
      id: orderId,
      user_id: userId,
      order_code: orderCode,
      status: "PENDING",
      recipient_name: recipientName,
      phone,
      address,
      city_id: input.districtId,
      postal_code: input.postalCode.trim(),
      courier: option.code,
      courier_service: option.service,
      subtotal,
      shipping_cost: option.cost,
      total_amount: subtotal + option.cost,
      created_at: new Date().toISOString(),
    },
    artworks.map((artwork) => ({
      id: crypto.randomUUID(),
      order_id: orderId,
      artwork_id: artwork.id,
      price: artwork.price,
      weight_gram: artwork.weight_gram,
    }))
  );
  if (!saved) return fail("Pesanan gagal disimpan. Coba lagi, ya.");

  // 5) Karya yang sudah dipesan dikeluarkan dari keranjang
  await removeArtworksFromCart(userId, ids);

  return { orderCode, error: null };
}

export async function getOrders(userId: string): Promise<Order[] | null> {
  return fetchOrders(userId);
}
