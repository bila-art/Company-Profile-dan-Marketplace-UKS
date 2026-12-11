"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkShippingAction, createOrderAction } from "@/app/akun/checkout/actions";
import ShippingNotice from "@/components/catalog/ShippingNotice";
import { Button, ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import type { Artwork } from "@/lib/types/artwork";
import type { ShippingOption } from "@/lib/types/shipping";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { RegionResult, ShippingResult } from "@/services/ShippingService";
import AddressForm, { type Address } from "./AddressForm";
import ShippingPicker from "./ShippingPicker";

const STEPS = ["Keranjang", "Alamat Pengiriman", "Pengiriman & Pembayaran", "Konfirmasi"];

type CheckoutViewProps = {
  artworks: Artwork[];
  buyerName: string;
  provinces: RegionResult;
};

// Halaman checkout untuk satu atau beberapa karya.
// Pesanan disimpan dengan status menunggu pembayaran. Midtrans dibuat di tahap berikutnya.
export default function CheckoutView({ artworks, buyerName, provinces }: CheckoutViewProps) {
  const [step, setStep] = useState(2); // 2 = alamat, 3 = pengiriman
  const [address, setAddress] = useState<Address | null>(null);
  const [shippingResult, setShippingResult] = useState<ShippingResult | null>(null);
  const [shipping, setShipping] = useState<ShippingOption | null>(null); // layanan kirim terpilih
  const [orderError, setOrderError] = useState("");
  const [, startTransition] = useTransition();
  const [saving, startSaving] = useTransition(); // true selama pesanan disimpan

  // Karya yang sudah terjual tidak ikut dibayar
  const available = artworks.filter((artwork) => artwork.status === "AVAILABLE");
  const sold = artworks.filter((artwork) => artwork.status === "SOLD");
  const subtotal = available.reduce((total, artwork) => total + artwork.price, 0);
  const total = subtotal + (shipping?.cost ?? 0);
  const weightKg = available.reduce((sum, artwork) => sum + artwork.weight_gram, 0) / 1000;

  if (available.length === 0) {
    return (
      <div className="empty-state">
        <h2>Yah, karyanya sudah terjual.</h2>
        <p>Masih banyak karya lain yang bisa kamu bawa pulang.</p>
        <ButtonLink href="/akun/koleksi">Lihat Koleksi</ButtonLink>
      </div>
    );
  }

  // Alamat lengkap -> pindah ke langkah pengiriman dan hitung ongkirnya
  const goToShipping = (newAddress: Address) => {
    setAddress(newAddress);
    setShippingResult(null);
    setShipping(null);
    setOrderError("");
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const ids = available.map((artwork) => artwork.id);
    startTransition(async () => {
      setShippingResult(await checkShippingAction(newAddress.districtId, ids));
    });
  };

  const backToAddress = () => {
    setShipping(null);
    setStep(2);
  };

  const confirmOrder = () => {
    if (!address || !shipping) return;
    setOrderError("");

    startSaving(async () => {
      // Kalau berhasil, server langsung memindahkan ke halaman "Terima kasih"
      const error = await createOrderAction({
        artworkIds: available.map((artwork) => artwork.id),
        recipientName: address.name,
        phone: address.phone,
        address: address.fullAddress,
        postalCode: address.postalCode,
        districtId: address.districtId,
        courier: shipping.code,
        courierService: shipping.service,
      });
      if (error) setOrderError(error);
    });
  };

  return (
    <>
      <div className="stepper">
        {STEPS.map((label, index) => (
          <div key={label} className={step >= index + 1 ? "active" : ""}>
            <span>{step > index + 1 ? <Icon name="check" size={15} /> : index + 1}</span>
            <strong>{label}</strong>
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <div>
          {/* Form alamat disembunyikan, bukan dihapus, supaya isinya tidak hilang saat kembali */}
          <div className="checkout-form" hidden={step !== 2}>
            <AddressForm buyerName={buyerName} provinces={provinces} onNext={goToShipping} />
          </div>

          {step === 3 && address && (
            <div className="checkout-form">
              <h2>Pengiriman</h2>
              <p>Total berat karya {weightKg.toLocaleString("id-ID")} kg. Pilih layanan kirimnya, ya.</p>

              <div className="address-recap">
                <strong>
                  {address.name} · {address.phone}
                </strong>
                <span>{address.fullAddress}</span>
                <button type="button" onClick={backToAddress}>
                  Ubah alamat
                </button>
              </div>

              <ShippingPicker result={shippingResult} selected={shipping} onSelect={setShipping} />

              <p className="checkout-terms">
                Dengan memesan, kamu menyetujui <Link href="/syarat-ketentuan">Syarat & Ketentuan</Link> UKS
              </p>
              {orderError && (
                <p className="form-warning" role="alert">
                  {orderError}
                </p>
              )}
              <Button onClick={confirmOrder} icon="arrow" disabled={!shipping || saving}>
                {saving ? "Menyimpan pesanan..." : "Konfirmasi Pesanan"}
              </Button>
            </div>
          )}
        </div>

        <div className="checkout-summary">
          <h3>Ringkasan Pesanan</h3>
          {available.map((artwork) => (
            <div className="checkout-item" key={artwork.id}>
              <img src={artwork.images[0]} alt="" />
              <span>
                <strong>{artwork.title}</strong>
                <small>karya {artwork.artist}</small>
              </span>
              <b>{formatRupiah(artwork.price)}</b>
            </div>
          ))}
          {sold.length > 0 && (
            <p role="status">
              Sudah terjual, tidak ikut dihitung: {sold.map((artwork) => artwork.title).join(", ")}
            </p>
          )}
          <p>
            <span>Subtotal ({available.length} karya)</span>
            <strong>{formatRupiah(subtotal)}</strong>
          </p>
          <p>
            <span>{shipping ? `Ongkir ${shipping.code.toUpperCase()} ${shipping.service}` : "Ongkir"}</span>
            <strong>{shipping ? formatRupiah(shipping.cost) : "Belum dipilih"}</strong>
          </p>
          <div className="checkout-summary-total">
            <span>{shipping ? "Total" : "Total sementara"}</span>
            <strong>{formatRupiah(total)}</strong>
          </div>
          <ShippingNotice />
        </div>
      </div>
    </>
  );
}
