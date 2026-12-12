"use server";

import { redirect } from "next/navigation";
import type { NewOrderInput } from "@/lib/types/order";
import { getCurrentUser, saveLoginDestination } from "@/services/AuthService";
import { createOrder } from "@/services/OrderService";
import { getCities, getDistricts, getShippingOptions } from "@/services/ShippingService";

// Dipanggil tombol "Beli Sekarang"
export async function buyNowAction(artworkId: string) {
  const checkoutPath = `/akun/checkout?karya=${artworkId}`;
  const user = await getCurrentUser();

  if (!user) {
    // Belum login: ingat tujuannya, supaya setelah login langsung ke checkout karya ini
    await saveLoginDestination(checkoutPath);
    redirect("/login");
  }

  // Admin tidak berbelanja
  redirect(user.role === "BUYER" ? checkoutPath : "/admin");
}

// Action di bawah hanya untuk pengguna login, supaya kuota RajaOngkir tidak dipakai sembarang orang

export async function getCitiesAction(provinceId: number) {
  if (!(await getCurrentUser())) redirect("/login");
  return getCities(provinceId);
}

export async function getDistrictsAction(cityId: number) {
  if (!(await getCurrentUser())) redirect("/login");
  return getDistricts(cityId);
}

export async function checkShippingAction(districtId: number, artworkIds: string[]) {
  if (!(await getCurrentUser())) redirect("/login");
  return getShippingOptions(districtId, artworkIds);
}

// Tombol "Bayar Sekarang": membuat pesanan (status menunggu pembayaran).
// Hasilnya kode pesanan, lalu browser langsung membuka popup pembayaran Midtrans.
export async function createOrderAction(
  input: NewOrderInput
): Promise<{ orderCode: string; error: null } | { orderCode: null; error: string }> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return createOrder(user.id, input);
}
