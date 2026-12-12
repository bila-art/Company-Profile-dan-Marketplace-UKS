import { NextResponse } from "next/server";
import { getCurrentUser } from "@/services/AuthService";
import { createPayment } from "@/services/PaymentService";

// POST /api/payments/create
// Dipanggil tombol "Bayar". Isi: { orderCode: "UKS-20261214-ABC123", method: "qris" (opsional) }
// Jawaban: { token } bila berhasil, atau { error } bila gagal
export async function POST(request: Request) {
  // Hanya pembeli yang sudah login
  const user = await getCurrentUser();
  if (!user || user.role !== "BUYER") {
    return NextResponse.json({ error: "Masuk dulu, ya." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const orderCode = typeof body?.orderCode === "string" ? body.orderCode : "";
  if (!orderCode) return NextResponse.json({ error: "Kode pesanan kosong." }, { status: 400 });

  const method = typeof body?.method === "string" ? body.method : undefined;

  const result = await createPayment(user, orderCode, method);
  if (result.error !== null) return NextResponse.json({ error: result.error }, { status: 400 });

  return NextResponse.json({ token: result.token });
}
