"use client";

import { useActionState } from "react";
import { addToCartAction, type AddToCartState } from "@/app/akun/keranjang/actions";
import Icon from "@/components/ui/Icon";

// Tombol "Masukkan Keranjang" di halaman detail karya.
// Berhasil -> pindah ke keranjang. Gagal -> pesan muncul di bawah tombol.
export default function AddToCartButton({ artworkId }: { artworkId: string }) {
  const initial: AddToCartState = { error: null };
  // bind: id karya ikut dikirim ke Server Action saat form disubmit
  const [state, formAction, pending] = useActionState(addToCartAction.bind(null, artworkId), initial);

  return (
    <form action={formAction} className="add-to-cart">
      <button type="submit" className="button button-outline" disabled={pending}>
        {pending ? "Memasukkan..." : "Masukkan Keranjang"}
        <Icon name="cart" size={18} />
      </button>
      {state?.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
