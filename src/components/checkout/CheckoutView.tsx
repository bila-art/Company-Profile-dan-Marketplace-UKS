import ShippingNotice from "@/components/catalog/ShippingNotice";
import { ButtonLink } from "@/components/ui/Button";
import type { Artwork } from "@/lib/types/artwork";
import { formatRupiah } from "@/lib/utils/formatRupiah";

const STEPS = ["Keranjang", "Alamat Pengiriman", "Pengiriman & Pembayaran", "Konfirmasi"];

type CheckoutViewProps = {
  artworks: Artwork[];
  buyerName: string;
};

// Halaman checkout untuk satu atau beberapa karya.
// Ongkir (RajaOngkir) dan pembayaran (Midtrans) dibuat di tahap berikutnya.
export default function CheckoutView({ artworks, buyerName }: CheckoutViewProps) {
  // Karya yang sudah terjual tidak ikut dibayar
  const available = artworks.filter((artwork) => artwork.status === "AVAILABLE");
  const sold = artworks.filter((artwork) => artwork.status === "SOLD");
  const subtotal = available.reduce((total, artwork) => total + artwork.price, 0);

  if (available.length === 0) {
    return (
      <div className="empty-state">
        <h2>Yah, karyanya sudah terjual.</h2>
        <p>Masih banyak karya lain yang bisa kamu bawa pulang.</p>
        <ButtonLink href="/akun/koleksi">Lihat Koleksi</ButtonLink>
      </div>
    );
  }

  return (
    <>
      <div className="stepper">
        {STEPS.map((step, index) => (
          <div key={step} className={index <= 1 ? "active" : ""}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <form className="checkout-form">
          <h2>Alamat Pengiriman</h2>
          <p>Isi alamat tujuan karyamu, ya.</p>
          <div className="form-grid">
            <label>
              Nama penerima
              <input name="recipient_name" defaultValue={buyerName} />
            </label>
            <label>
              Nomor WhatsApp
              <input name="phone" type="tel" placeholder="08xxxxxxxxxx" />
            </label>
            <label className="wide">
              Alamat lengkap
              <textarea name="address" rows={3} placeholder="Jalan, nomor rumah, kecamatan, kota" />
            </label>
            <label>
              Kode pos
              <input name="postal_code" inputMode="numeric" placeholder="25163" />
            </label>
          </div>
          <button type="button" className="button button-primary" disabled>
            Cek ongkir segera hadir
          </button>
        </form>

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
            <span>Ongkir</span>
            <strong>Dihitung dari alamat</strong>
          </p>
          <div className="checkout-summary-total">
            <span>Total sementara</span>
            <strong>{formatRupiah(subtotal)}</strong>
          </div>
          <ShippingNotice />
        </div>
      </div>
    </>
  );
}
