"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { SnapScript, openSnapPayment } from "@/components/order/snapPay";
import ShippingPicker from "./ShippingPicker";

const STEPS = ["Keranjang", "Alamat Pengiriman", "Pengiriman & Pembayaran", "Konfirmasi"];

type CheckoutViewProps = {
  artworks: Artwork[];
  buyerName: string;
  provinces: RegionResult;
};

// Halaman checkout untuk satu atau beberapa karya.
// Alur: alamat -> pilih kurir -> "Bayar Sekarang". Metode & bank dipilih di popup Midtrans.
// Pesanan disimpan (menunggu pembayaran), lalu popup Midtrans langsung terbuka,
// jadi pembeli tidak sempat lupa membayar.
export default function CheckoutView({ artworks, buyerName, provinces }: CheckoutViewProps) {
  const router = useRouter();
  const [step, setStep] = useState(2); // 2 = alamat, 3 = pengiriman
  const [address, setAddress] = useState<Address | null>(null);
  const [shippingResult, setShippingResult] = useState<ShippingResult | null>(null);
  const [shipping, setShipping] = useState<ShippingOption | null>(null); // layanan kirim terpilih
  const [placedOrder, setPlacedOrder] = useState<string | null>(null); // kode pesanan yang baru dibuat
  const [orderError, setOrderError] = useState("");
  const [, startTransition] = useTransition();
  const [saving, startSaving] = useTransition(); // true selama pesanan disimpan

  // Karya yang sudah terjual, sedang pending, atau diarsipkan tidak ikut dibayar
  const available = artworks.filter((artwork) => artwork.status === "AVAILABLE" && !artwork.held && !artwork.isArchived);
  const unavailable = artworks.filter((artwork) => !available.includes(artwork));
  const pendingElsewhere = artworks.some((artwork) => artwork.held);
  const subtotal = available.reduce((total, artwork) => total + artwork.price, 0);
  const total = subtotal + (shipping?.cost ?? 0);
  const weightKg = available.reduce((sum, artwork) => sum + artwork.weight_gram, 0) / 1000;

  // Pesanan sudah dibuat: formnya diganti, jadi tidak muncul lagi setelah popup Midtrans ditutup.
  // Harus dicek paling dulu, karena karyanya sekarang tertahan oleh pesanan ini sendiri
  if (placedOrder) {
    return (
      <>
        <SnapScript />
        <div className="empty-state" role="status">
          <h2>Pesananmu sudah dibuat.</h2>
          <p>Lanjutkan pembayaran di jendela Midtrans, ya.</p>
          <ButtonLink href={`/akun/pesanan/${placedOrder}`}>Lihat Pesanan</ButtonLink>
        </div>
      </>
    );
  }

  if (available.length === 0) {
    return (
      <div className="empty-state">
        <h2>{pendingElsewhere ? "Karyanya sedang menunggu pembayaran." : "Yah, karyanya sudah terjual."}</h2>
        <p>
          {pendingElsewhere
            ? "Kalau itu pesananmu, lanjutkan pembayarannya atau batalkan dulu di Pesanan Saya."
            : "Masih banyak karya lain yang bisa kamu bawa pulang."}
        </p>
        <ButtonLink href={pendingElsewhere ? "/akun/pesanan" : "/akun/koleksi"}>
          {pendingElsewhere ? "Lihat Pesanan Saya" : "Lihat Koleksi"}
        </ButtonLink>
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
      // 1) Simpan pesanan (menunggu pembayaran)
      const order = await createOrderAction({
        artworkIds: available.map((artwork) => artwork.id),
        recipientName: address.name,
        phone: address.phone,
        address: address.fullAddress,
        postalCode: address.postalCode,
        districtId: address.districtId,
        courier: shipping.code,
        courierService: shipping.service,
      });
      if (order.error !== null) {
        setOrderError(order.error);
        return;
      }

      // 2) Langsung buka popup Midtrans. Setelah ditutup, halaman hasil yang menentukan pesannya
      //    dari status pesanan: sudah bayar -> terima kasih, belum -> menunggu pembayaran
      setPlacedOrder(order.orderCode);
      const message = await openSnapPayment(order.orderCode, () =>
        router.push(`/akun/pesanan/hasil?kode=${order.orderCode}`)
      );
      // Popup gagal dibuka: pesanan sudah tersimpan, jadi arahkan ke detailnya
      if (message) router.push(`/akun/pesanan/${order.orderCode}`);
    });
  };

  return (
    <>
      <SnapScript />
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
              <h2>Pengiriman & Pembayaran</h2>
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

              <p>Metode pembayaran dan bank dipilih di jendela Midtrans setelah kamu klik Bayar Sekarang.</p>

              <p className="checkout-terms">
                Dengan memesan, kamu menyetujui <Link href="/akun/syarat-ketentuan">Syarat & Ketentuan</Link> UKS
              </p>
              {orderError && (
                <p className="form-warning" role="alert">
                  {orderError}
                </p>
              )}
              <Button onClick={confirmOrder} icon="arrow" disabled={!shipping || saving}>
                {saving ? "Menyiapkan pembayaran..." : "Bayar Sekarang"}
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
          {unavailable.length > 0 && (
            <p role="status">
              Sudah terjual, pending, atau tidak tersedia, tidak ikut dihitung: {unavailable.map((artwork) => artwork.title).join(", ")}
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
          <ShippingNotice termsHref="/akun/syarat-ketentuan" />
        </div>
      </div>
    </>
  );
}
