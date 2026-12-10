"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/services/AuthService";
import { addToCart, removeFromCart } from "@/services/CartService";

// Server Action keranjang. Siapa pembelinya selalu dibaca dari sesi di server,
// bukan dikirim dari browser, supaya tidak bisa mengubah keranjang orang lain.

export type AddToCartState = { error: string | null };

export async function addToCartAction(artworkId: string): Promise<AddToCartState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // pengunjung harus login dulu
  if (user.role !== "BUYER") return { error: "Keranjang hanya untuk akun pembeli." };

  const error = await addToCart(user.id, artworkId);
  if (error) return { error };

  redirect("/akun/keranjang");
}

export async function removeFromCartAction(itemId: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await removeFromCart(user.id, itemId);
  refresh(); // muat ulang isi keranjang di layar
}
