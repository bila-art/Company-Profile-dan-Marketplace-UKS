"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/services/AuthService";
import { addToCart, removeArtworksFromCart, removeFromCart } from "@/services/CartService";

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

// Tombol di halaman detail karya: memasukkan atau mengeluarkan karya dari keranjang.
// "shouldAdd" = keadaan yang diinginkan, jadi klik berulang tidak pernah membuat karya dobel.
export type ToggleCartState = { error: string | null; inCart: boolean };

export async function toggleCartAction(artworkId: string, shouldAdd: boolean): Promise<ToggleCartState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "BUYER") return { error: "Keranjang hanya untuk akun pembeli.", inCart: false };

  if (shouldAdd) {
    const error = await addToCart(user.id, artworkId); // addToCart sendiri menolak karya dobel / terjual
    if (error) return { error, inCart: false };
  } else {
    await removeArtworksFromCart(user.id, [artworkId]);
  }

  refresh(); // muat ulang data halaman (isi keranjang)
  return { error: null, inCart: shouldAdd };
}

export async function removeFromCartAction(itemId: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await removeFromCart(user.id, itemId);
  refresh(); // muat ulang isi keranjang di layar
}
