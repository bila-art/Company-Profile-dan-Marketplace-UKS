import { NextResponse } from "next/server";
import type { MidtransNotification } from "@/lib/types/payment";
import { handleNotification } from "@/services/PaymentService";

// POST /api/payments/notification
// Webhook: Midtrans memanggil alamat ini setiap status pembayaran berubah.
// Daftarkan di dashboard Midtrans > Settings > Payment > Notification URL.
// Signature dicek di PaymentService, jadi notifikasi palsu ditolak.
export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as MidtransNotification | null;
  if (!payload) return NextResponse.json({ message: "Body tidak valid." }, { status: 400 });

  const result = await handleNotification(payload);
  return NextResponse.json({ message: result.message }, { status: result.status });
}
