"use server";

import { cancelOrderByAdmin, updateOrderStatus } from "@/services/AdminOrderService";
import type { AdminActionResult } from "@/lib/types/artwork";

// Server Action pesanan. updateOrderStatus memeriksa sendiri bahwa pemanggilnya ADMIN,
// jadi pembeli yang memanggil action ini langsung ditolak.

// Majukan status pesanan satu langkah (nomor resi hanya dipakai saat menuju SHIPPED).
// Halaman Pesanan Saya milik pembeli membaca langsung dari database, jadi status barunya langsung tampil.
export async function updateOrderStatusAction(
  orderCode: string,
  nextStatus: string,
  trackingNumber?: string
): Promise<AdminActionResult> {
  return updateOrderStatus(orderCode, nextStatus, trackingNumber);
}

// Admin membatalkan pesanan yang tidak bersedia diterima
export async function cancelOrderAdminAction(orderCode: string): Promise<AdminActionResult> {
  return cancelOrderByAdmin(orderCode);
}
