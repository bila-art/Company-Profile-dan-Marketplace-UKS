import { cancelTransaction } from "@/gateways/MidtransGateway";
import {
  fetchOrderByCode,
  fetchOrders,
  fetchPaymentByOrderId,
  insertOrder,
  updateOrderStatusIfPending,
  updatePayment,
} from "@/gateways/SupabaseGateway";
import { hasSecretKey } from "@/lib/supabase/admin";
import type { NewOrderInput, Order, OrderDetail } from "@/lib/types/order";
import { removeArtworksFromCart } from "./CartService";
import { getLatestArtworks } from "./CatalogService";
import { syncPaymentStatus } from "./PaymentService";
import { getShippingOptions } from "./ShippingService";

// =========================================================
// OrderService: aturan membuat dan melihat pesanan.
// - Harga, berat, dan ongkir selalu dihitung ulang di server.
// - Pesanan baru berstatus PENDING (menunggu pembayaran; dibayar lewat PaymentService).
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
  // Karya yang diarsipkan Admin tidak boleh dipesan (dicek di server, bukan hanya di tampilan)
  if (artworks.some((artwork) => artwork.isArchived)) {
    return fail("Ada karya yang sudah tidak tersedia. Muat ulang halaman, ya.");
  }
  if (artworks.some((artwork) => artwork.status !== "AVAILABLE")) {
    return fail("Yah, ada karya yang baru saja terjual. Muat ulang halaman, ya.");
  }

  // Karya yang sedang ditahan pesanan lain (menunggu pembayaran) tidak boleh dipesan lagi
  if (artworks.some((artwork) => artwork.held)) {
    return fail("Karya ini sedang menunggu pembayaran dari pesanan lain. Cek Pesanan Saya kalau itu pesananmu, ya.");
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

// Pembeli membatalkan pesanannya sendiri (hanya selama belum dibayar).
// Mengembalikan pesan error, atau null bila berhasil.
export async function cancelOrder(orderCode: string): Promise<string | null> {
  if (!hasSecretKey()) return "Pesanan belum bisa dibatalkan karena SUPABASE_SECRET_KEY belum diisi.";

  // Dibaca lewat client pembeli, jadi pesanan orang lain tidak akan ditemukan
  const order = await fetchOrderByCode(orderCode);
  if (!order) return "Pesanan tidak ditemukan.";
  if (order.status === "CANCELLED") return null;

  // Cek dulu ke Midtrans: kalau pembeli ternyata sudah membayar, pesanan tidak boleh dibatalkan
  await syncPaymentStatus(order);
  const latest = await fetchOrderByCode(orderCode);
  if (latest?.status === "CANCELLED") return null;
  if (latest?.status !== "PENDING") return "Pesanan ini sudah dibayar, jadi tidak bisa dibatalkan.";

  // Batalkan juga di Midtrans supaya nomor VA / kode bayarnya mati
  const payment = await fetchPaymentByOrderId(order.id);
  if (payment) {
    const result = await cancelTransaction(payment.midtrans_order_id);
    if (!result.ok && !result.notFound) return "Gagal membatalkan pembayaran di Midtrans. Coba lagi, ya.";
    await updatePayment(payment.id, { transaction_status: "cancel" });
  }

  // Pesanan batal -> tidak lagi menahan karya, karyanya bisa dipesan lagi
  await updateOrderStatusIfPending(order.id, "CANCELLED");
  return null;
}

// Satu pesanan milik pembeli yang login (null bila tidak ada atau bukan miliknya)
export async function getOrderByCode(orderCode: string): Promise<OrderDetail | null> {
  return fetchOrderByCode(orderCode);
}

export async function getOrders(userId: string): Promise<Order[] | null> {
  const orders = await fetchOrders(userId);
  if (!orders) return null;

  // Pesanan yang masih menunggu bayar: cek ke Midtrans, siapa tahu sudah lunas.
  // Dengan begitu status langsung benar walau webhook belum sampai (contoh: di localhost)
  const pending = orders.filter((order) => order.status === "PENDING");
  if (pending.length === 0) return orders;

  await Promise.all(pending.map((order) => syncPaymentStatus(order)));
  return (await fetchOrders(userId)) ?? orders;
}
