"use server";

import { getCurrentUser } from "@/services/AuthService";
import { cancelOrder } from "@/services/OrderService";

// Tombol "Batalkan Pesanan". Mengembalikan pesan error, atau null bila berhasil
export async function cancelOrderAction(orderCode: string): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "BUYER") return "Masuk dulu, ya.";

  return cancelOrder(orderCode);
}
