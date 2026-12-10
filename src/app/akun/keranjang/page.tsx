import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import CartView from "@/components/cart/CartView";
import { getCurrentUser } from "@/services/AuthService";
import { getCart } from "@/services/CartService";

export const metadata: Metadata = { title: "Keranjang" };

// Ambil keranjang milik pembeli yang sedang login
async function CartContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <CartView items={await getCart(user.id)} />;
}

export default function CartPage() {
  return (
    <div className="account-cart-view">
      <h1>
        Keranjang <em>Saya</em>
      </h1>
      <Suspense fallback={<p>Memuat keranjang...</p>}>
        <CartContent />
      </Suspense>
    </div>
  );
}
