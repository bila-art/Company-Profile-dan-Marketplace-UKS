"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toggleCartAction } from "@/app/akun/keranjang/actions";
import Icon from "@/components/ui/Icon";

// Tombol keranjang di halaman detail karya. Bekerja seperti saklar:
// - belum di keranjang -> "Masukkan Keranjang" (klik = masuk)
// - sudah di keranjang -> "Sudah di Keranjang" (klik = keluar lagi)
// Karya hanya 1 unit, jadi tidak mungkin masuk keranjang dua kali.
export default function AddToCartButton({ artworkId, initialInCart }: { artworkId: string; initialInCart: boolean }) {
  const [inCart, setInCart] = useState(initialInCart);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await toggleCartAction(artworkId, !inCart);
      if (result.error) setError(result.error);
      else setInCart(result.inCart);
    });
  }

  return (
    <div className="add-to-cart">
      <button type="button" className="button button-outline" onClick={handleClick} disabled={pending} aria-pressed={inCart}>
        {inCart ? (
          <>
            <Icon name="check" size={18} />
            Sudah di Keranjang
          </>
        ) : (
          <>
            {pending ? "Memasukkan..." : "Masukkan Keranjang"}
            <Icon name="cart" size={18} />
          </>
        )}
      </button>
      {inCart && (
        <p className="add-to-cart-note">
          Klik lagi untuk mengeluarkan dari keranjang. <Link href="/akun/keranjang">Lihat Keranjang</Link>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
