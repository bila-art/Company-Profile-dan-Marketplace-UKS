import {
  fetchOrderByCode,
  fetchPaymentByMidtransOrderId,
  fetchPaymentByOrderId,
  insertPayment,
  markOrderArtworksSold,
  updateOrderStatusIfPending,
  updatePayment,
} from "@/gateways/SupabaseGateway";
import {
  PAYMENT_WINDOW_HOURS,
  createSnapToken,
  fetchTransactionStatus,
  hasMidtransKey,
  isValidSignature,
} from "@/gateways/MidtransGateway";
import { getEnabledPayments } from "@/lib/paymentMethods";
import { hasSecretKey } from "@/lib/supabase/admin";
import type { UserProfile } from "@/lib/types/auth";
import type { OrderStatus } from "@/lib/types/order";
import type { CreatePaymentResult, MidtransNotification, PaymentRow } from "@/lib/types/payment";

// =========================================================
// PaymentService: aturan pembayaran lewat Midtrans.
// - createPayment : minta Snap token untuk pesanan milik pembeli (tombol Bayar).
// - handleNotification : memproses webhook Midtrans (cek signature, ubah status).
// - syncPaymentStatus : tanya status ke Midtrans bila webhook belum sampai.
// Karya tetap AVAILABLE selama menunggu bayar. Ia "ditahan" oleh pesanan PENDING
// (lihat OrderService), dan menjadi SOLD hanya setelah pembayaran lunas.
// =========================================================

// Status akhir dari Midtrans: setelah ini pembayaran tidak berubah lagi
const FINAL_STATUSES = ["settlement", "capture", "deny", "cancel", "expire", "failure"];

// Sudah lewat batas waktu bayar?
export function isPaymentExpired(createdAt: string): boolean {
  return Date.now() - new Date(createdAt).getTime() > PAYMENT_WINDOW_HOURS * 60 * 60 * 1000;
}

// ---------------------------------------------------------
// 1) Tombol "Bayar": minta Snap token (methodId = pilihan metode di checkout, boleh kosong)
// ---------------------------------------------------------
export async function createPayment(
  user: UserProfile,
  orderCode: string,
  methodId?: string
): Promise<CreatePaymentResult> {
  const fail = (error: string): CreatePaymentResult => ({ token: null, error });

  if (!hasMidtransKey() || !hasSecretKey()) return fail("Pembayaran belum bisa dipakai karena kunci Midtrans belum diisi.");

  // Pesanan dibaca lewat client pembeli, jadi pesanan orang lain tidak akan ditemukan
  const order = await fetchOrderByCode(orderCode);
  if (!order) return fail("Pesanan tidak ditemukan.");
  if (order.status !== "PENDING") return fail("Pesanan ini sudah tidak menunggu pembayaran.");

  // Lewat batas waktu bayar: batalkan, karyanya terbuka lagi untuk pembeli lain
  if (isPaymentExpired(order.created_at)) {
    await updateOrderStatusIfPending(order.id, "CANCELLED");
    return fail("Batas waktu pembayaran sudah habis, jadi pesanan dibatalkan. Silakan pesan ulang, ya.");
  }

  // Jangan lanjut kalau ada karya yang ternyata sudah terjual
  const soldOut = order.order_items.some((item) => item.artworks?.status !== "AVAILABLE");
  if (soldOut) {
    await updateOrderStatusIfPending(order.id, "CANCELLED");
    return fail("Yah, ada karya di pesanan ini yang sudah terjual. Pesanan dibatalkan.");
  }

  // Sudah pernah minta token? Pakai lagi, karena Midtrans menolak order id yang sama dua kali
  const existing = await fetchPaymentByOrderId(order.id);
  if (existing?.snap_token) return { token: existing.snap_token, error: null };

  // Rincian item: total semua item harus sama dengan gross_amount
  const items = order.order_items.map((item) => ({
    id: item.artworks?.id ?? item.id,
    name: item.artworks?.title ?? "Karya seni",
    price: Math.round(item.price),
  }));
  items.push({
    id: "ONGKIR",
    name: `Ongkir ${order.courier.toUpperCase()} ${order.courier_service}`,
    price: Math.round(order.shipping_cost),
  });
  const grossAmount = items.reduce((total, item) => total + item.price, 0);

  let token: string;
  try {
    token = await createSnapToken({
      orderId: order.order_code, // order_code sudah unik, dipakai sebagai order id Midtrans
      grossAmount,
      items,
      customer: { name: order.recipient_name, email: user.email, phone: order.phone },
      enabledPayments: getEnabledPayments(methodId),
      finishUrl: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/akun/pesanan/hasil?kode=${order.order_code}`,
    });
  } catch (err) {
    console.error("Gagal meminta Snap token:", err);
    return fail("Gagal menghubungi Midtrans. Coba lagi sebentar, ya.");
  }

  // Simpan di tabel payments
  const saved = await insertPayment({
    id: crypto.randomUUID(),
    order_id: order.id,
    midtrans_order_id: order.order_code,
    gross_amount: grossAmount,
    snap_token: token,
  });
  if (!saved) return fail("Token pembayaran gagal disimpan. Coba lagi, ya.");

  return { token, error: null };
}

// ---------------------------------------------------------
// 2) Webhook: Midtrans memberi tahu hasil pembayaran
// ---------------------------------------------------------
export type NotificationResult = { status: number; message: string };

export async function handleNotification(payload: MidtransNotification): Promise<NotificationResult> {
  // a) Tolak notifikasi palsu: signature harus cocok dengan Server Key kita
  if (!isValidSignature(payload)) return { status: 403, message: "Signature tidak valid." };

  // b) Cari data pembayarannya
  const payment = await fetchPaymentByMidtransOrderId(payload.order_id);
  if (!payment) return { status: 404, message: "Pembayaran tidak ditemukan." };

  // c) Jumlah di notifikasi harus sama dengan yang kita simpan
  if (Number(payload.gross_amount) !== Number(payment.gross_amount)) {
    return { status: 400, message: "Jumlah pembayaran tidak cocok." };
  }

  await applyPaymentStatus(payment, payload);
  return { status: 200, message: "OK" };
}

// Ubah status Midtrans menjadi status pesanan kita
function toOrderStatus(payload: MidtransNotification): OrderStatus {
  switch (payload.transaction_status) {
    case "settlement":
      return "PAID";
    case "capture": // kartu kredit: lunas kecuali ditandai curang / perlu dicek
      if (payload.fraud_status === "challenge") return "PENDING";
      return payload.fraud_status === "deny" ? "CANCELLED" : "PAID";
    case "deny":
    case "cancel":
    case "expire":
    case "failure":
      return "CANCELLED";
    default: // "pending"
      return "PENDING";
  }
}

// "2026-12-14 10:15:00" (WIB) -> format ISO untuk kolom timestamp
function toIsoDate(wibTime: string | undefined): string {
  const date = wibTime ? new Date(wibTime.replace(" ", "T") + "+07:00") : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

// Catat hasil di payments, lalu ubah pesanan dan karya.
// Aman dipanggil berulang (idempoten): pesanan hanya berubah bila masih PENDING.
async function applyPaymentStatus(payment: PaymentRow, payload: MidtransNotification): Promise<void> {
  const newStatus = toOrderStatus(payload);

  // Notifikasi "pending" yang datang terlambat tidak boleh menimpa status akhir
  const alreadyFinal = FINAL_STATUSES.includes(payment.transaction_status ?? "");
  if (newStatus === "PENDING" && alreadyFinal) return;

  await updatePayment(payment.id, {
    transaction_id: payload.transaction_id ?? payment.transaction_id,
    payment_type: payload.payment_type ?? payment.payment_type,
    transaction_status: payload.transaction_status,
    notification_payload: payload,
    paid_at: newStatus === "PAID" ? payment.paid_at ?? toIsoDate(payload.settlement_time) : payment.paid_at,
  });

  if (newStatus === "PAID") {
    // true hanya pada notifikasi pertama, jadi karya tidak diproses dua kali
    const changed = await updateOrderStatusIfPending(payment.order_id, "PAID");
    if (changed) await markOrderArtworksSold(payment.order_id);
  } else if (newStatus === "CANCELLED") {
    // Karya otomatis terbuka lagi: pesanan tidak PENDING, jadi tidak menahan karya
    await updateOrderStatusIfPending(payment.order_id, "CANCELLED");
  }
}

// ---------------------------------------------------------
// 3) Cadangan webhook: tanya status langsung ke Midtrans
// ---------------------------------------------------------
// Dipanggil saat pembeli membuka daftar / detail / hasil pesanan yang masih PENDING.
// Berguna di localhost, karena Midtrans tidak bisa mengirim webhook ke komputer kita.
export async function syncPaymentStatus(order: { id: string; status: OrderStatus }): Promise<void> {
  if (order.status !== "PENDING" || !hasMidtransKey() || !hasSecretKey()) return;

  try {
    const payment = await fetchPaymentByOrderId(order.id);
    if (!payment) return; // belum pernah menekan tombol Bayar

    const latest = await fetchTransactionStatus(payment.midtrans_order_id);
    if (latest) await applyPaymentStatus(payment, latest);
  } catch (err) {
    console.error("Gagal sinkron status pembayaran:", err);
  }
}
