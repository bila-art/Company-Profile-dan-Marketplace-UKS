"use client";

import Link from "next/link";
import { useState } from "react";
import { removeFromCartAction } from "@/app/akun/keranjang/actions";
import ShippingNotice from "@/components/catalog/ShippingNotice";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import type { CartItem } from "@/lib/types/cart";
import { formatRupiah } from "@/lib/utils/formatRupiah";

// Isi halaman keranjang sesuai desain Figma: daftar karya + ringkasan pesanan
export default function CartView({ items }: { items: CartItem[] }) {
  // Yang disimpan adalah item yang TIDAK dicentang, jadi item baru otomatis tercentang
  const [unchecked, setUnchecked] = useState<string[]>([]);

  // Karya yang sudah terjual, sedang pending, atau diarsipkan tidak bisa dipilih
  const available = items.filter(
    (item) => item.artwork.status === "AVAILABLE" && !item.artwork.held && !item.artwork.isArchived
  );
  const selected = available.filter((item) => !unchecked.includes(item.id));
  const subtotal = selected.reduce((total, item) => total + item.artwork.price, 0);
  const allSelected = available.length > 0 && selected.length === available.length;
  // Hanya karya yang dicentang yang dibawa ke checkout
  const checkoutPath = `/akun/checkout?karya=${selected.map((item) => item.artwork.id).join(",")}`;

  const toggle = (id: string) =>
    setUnchecked(unchecked.includes(id) ? unchecked.filter((x) => x !== id) : [...unchecked, id]);

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div>
          <Icon name="cart" size={40} />
        </div>
        <h2>Keranjang masih kosong.</h2>
        <p>Temukan lukisan dan kriya orisinal karya mahasiswa UKS.</p>
        <ButtonLink href="/akun/koleksi">Lihat Koleksi</ButtonLink>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <section className="cart-items">
        <div className="cart-select-all">
          <label>
            <input
              type="checkbox"
              checked={allSelected}
              onChange={() => setUnchecked(allSelected ? available.map((item) => item.id) : [])}
            />
            <span>Pilih Semua</span>
          </label>
          <strong>{selected.length} dipilih</strong>
        </div>

        {items.map(({ id, artwork }) => {
          const sold = artwork.status === "SOLD";
          const archived = artwork.isArchived; // diarsipkan Admin sesudah masuk keranjang
          const locked = sold || artwork.held || archived;
          const size = artwork.details.find((detail) => detail.label === "Ukuran")?.value;

          return (
            <article key={id}>
              <label className="cart-choice" aria-label={`Pilih ${artwork.title}`}>
                <input
                  type="checkbox"
                  checked={!locked && !unchecked.includes(id)}
                  disabled={locked}
                  onChange={() => toggle(id)}
                />
              </label>
              {/* Karya yang diarsipkan tidak punya halaman detail lagi, jadi tidak dijadikan tautan */}
              <Link
                href={archived ? "#" : `/akun/koleksi/${artwork.id}?from=keranjang`}
                className="cart-artwork-link"
                aria-disabled={archived}
                onClick={archived ? (event) => event.preventDefault() : undefined}
              >
                <img src={artwork.images[0]} alt="" />
                <div>
                  <span>{artwork.artist}</span>
                  <h3>{artwork.title}</h3>
                  <p>{size ? `${artwork.category} · ${size}` : artwork.category}</p>
                  <strong>
                    {archived
                      ? "Tidak tersedia"
                      : sold
                        ? "Sudah terjual"
                        : artwork.held
                          ? "Pending: menunggu pembayaran"
                          : formatRupiah(artwork.price)}
                  </strong>
                </div>
              </Link>
              <form action={removeFromCartAction.bind(null, id)}>
                <button type="submit" className="cart-remove" aria-label={`Hapus ${artwork.title}`}>
                  <Icon name="trash" />
                </button>
              </form>
            </article>
          );
        })}
      </section>

      <div className="order-summary">
        <h3>Ringkasan Pesanan</h3>
        <p>
          <span>Subtotal</span>
          <strong>{formatRupiah(subtotal)}</strong>
        </p>
        <p>
          <span>Ongkir</span>
          <strong>Dihitung saat checkout</strong>
        </p>
        <div>
          <span>Total sementara</span>
          <strong>{formatRupiah(subtotal)}</strong>
        </div>
        <ShippingNotice termsHref="/akun/syarat-ketentuan" />
        {selected.length > 0 ? (
          <ButtonLink href={checkoutPath} icon="arrow">
            Lanjut ke Checkout
          </ButtonLink>
        ) : (
          <button type="button" className="button button-primary" disabled>
            Pilih karya dulu
          </button>
        )}
        <small>
          <Icon name="shield" size={16} /> Harga pas, sudah termasuk packing kayu
        </small>
      </div>
    </div>
  );
}
