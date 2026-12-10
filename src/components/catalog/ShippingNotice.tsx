import Link from "next/link";
import Icon from "@/components/ui/Icon";

// Info statis wajib (SRS). Dipakai di detail karya, keranjang, dan checkout.
export default function ShippingNotice() {
  return (
    <div className="shipping-notice">
      <Icon name="package" size={20} />
      <div>
        <p>Dikemas dan diserahkan ke kurir maks. 2 hari kerja setelah pembayaran.</p>
        <p>
          <strong>Sedang Dipamerkan - Pengiriman Ditunda:</strong> kalau karya ini sedang ikut
          pameran, pengirimannya dilakukan setelah pameran selesai.
        </p>
        <Link href="/syarat-ketentuan">Syarat & Ketentuan</Link>
      </div>
    </div>
  );
}
