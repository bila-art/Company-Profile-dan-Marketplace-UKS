"use server";

import { redirect } from "next/navigation";
import { getCurrentUser, saveLoginDestination } from "@/services/AuthService";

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
