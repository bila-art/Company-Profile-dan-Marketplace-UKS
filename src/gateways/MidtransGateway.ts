import { createHash, timingSafeEqual } from "node:crypto";
import type { MidtransNotification, SnapRequest } from "@/lib/types/payment";

// =========================================================
// MidtransGateway: satu-satunya tempat memanggil API Midtrans.
// Hanya berjalan di SERVER, supaya Server Key tidak sampai ke browser.
// Dokumentasi: https://docs.midtrans.com
// =========================================================

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
const SNAP_URL = isProduction
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";
const API_URL = isProduction ? "https://api.midtrans.com/v2" : "https://api.sandbox.midtrans.com/v2";

// Batas waktu bayar. Setelah ini Midtrans mengirim notifikasi "expire"
export const PAYMENT_WINDOW_HOURS = 24;

// Midtrans memakai Basic Auth: Server Key sebagai username, password dikosongkan
function authHeader(): string {
  const serverKey = process.env.MIDTRANS_SERVER_KEY ?? "";
  return "Basic " + Buffer.from(`${serverKey}:`).toString("base64");
}

export function hasMidtransKey(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

// Format waktu yang diminta Midtrans (WIB), contoh: "2026-12-17 10:15:00 +0700"
function toMidtransTime(value: string): string {
  const wib = new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000);
  return `${wib.toISOString().slice(0, 19).replace("T", " ")} +0700`;
}

// Minta Snap token. Token inilah yang membuka popup pembayaran di browser
export async function createSnapToken(request: SnapRequest): Promise<string> {
  const response = await fetch(SNAP_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({
      transaction_details: { order_id: request.orderId, gross_amount: request.grossAmount },
      item_details: request.items.map((item) => ({
        id: item.id,
        name: item.name.slice(0, 50), // Midtrans membatasi nama item 50 huruf
        price: item.price,
        quantity: 1,
      })),
      customer_details: {
        first_name: request.customer.name,
        email: request.customer.email,
        phone: request.customer.phone,
      },
      // Batas bayar dihitung dari waktu pesanan dibuat, sama dengan batas penahanan karya
      expiry: { start_time: toMidtransTime(request.orderCreatedAt), unit: "hours", duration: PAYMENT_WINDOW_HOURS },
      // Tanpa ini Midtrans mengarahkan pembeli ke alamat bawaan dashboard (example.com)
      ...(request.finishUrl && { callbacks: { finish: request.finishUrl } }),
    }),
  });

  const result = await response.json();
  if (!response.ok || !result.token) {
    throw new Error(`Midtrans ${response.status}: ${JSON.stringify(result.error_messages ?? result)}`);
  }
  return result.token as string;
}

// Tanya langsung ke Midtrans status transaksi terbaru.
// Dipakai sebagai cadangan bila webhook belum sampai (contoh: saat tes di localhost)
export async function fetchTransactionStatus(orderId: string): Promise<MidtransNotification | null> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: "application/json", Authorization: authHeader() },
    cache: "no-store",
  });
  const result = await response.json();
  // Transaksi belum pernah dibuka di Snap: Midtrans menjawab 404
  if (!result.transaction_status) return null;
  return result as MidtransNotification;
}

// Batalkan transaksi di Midtrans supaya nomor VA / kode bayarnya tidak bisa dipakai lagi.
// Midtrans menjawab HTTP 200 dengan status_code di dalam isi jawaban:
// "200" = berhasil, "404" = transaksi belum pernah dibuat (pembeli belum memilih bank), lainnya = gagal
export async function cancelTransaction(orderId: string): Promise<{ ok: boolean; notFound: boolean }> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(orderId)}/cancel`, {
    method: "POST",
    headers: { Accept: "application/json", Authorization: authHeader() },
  });
  const result = await response.json().catch(() => ({}));
  const code = String(result.status_code ?? response.status);
  return { ok: code === "200", notFound: code === "404" };
}

// Cek keaslian webhook. Rumus dari Midtrans:
// SHA512(order_id + status_code + gross_amount + ServerKey) harus sama dengan signature_key
export function isValidSignature(payload: MidtransNotification): boolean {
  const { order_id, status_code, gross_amount, signature_key } = payload;
  if (!order_id || !status_code || !gross_amount || !signature_key) return false;

  const expected = createHash("sha512")
    .update(`${order_id}${status_code}${gross_amount}${process.env.MIDTRANS_SERVER_KEY ?? ""}`)
    .digest("hex");

  // timingSafeEqual butuh panjang yang sama
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature_key));
  return a.length === b.length && timingSafeEqual(a, b);
}
