import Link from "next/link";
import { buyNowAction } from "@/app/akun/checkout/actions";
import AddToCartButton from "@/components/cart/AddToCartButton";
import Icon from "@/components/ui/Icon";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { Artwork } from "@/lib/types/artwork";
import ArtworkGallery from "./ArtworkGallery";
import ShippingNotice from "./ShippingNotice";

type ArtworkDetailProps = {
  artwork: Artwork;
  basePath: string;
  inCart?: boolean; // karya ini sudah ada di keranjang pembeli (hanya dipakai di dalam akun)
};

// Tampilan detail satu karya (tata letak sesuai Figma).
// Di layar lebar gambarnya diam, hanya keterangan di kanan yang ikut di-scroll.
export default function ArtworkDetail({ artwork, basePath, inCart = false }: ArtworkDetailProps) {
  const sold = artwork.status === "SOLD";
  const inAccount = basePath.startsWith("/akun");
  // Pembeli yang sedang di akunnya tetap di dalam akun saat membuka Syarat & Ketentuan
  const termsHref = inAccount ? "/akun/syarat-ketentuan" : "/syarat-ketentuan";
  const getDetail = (label: string) => artwork.details.find((item) => item.label === label)?.value;

  // Cerita karya ditulis sebagai paragraf, sisanya masuk kotak spesifikasi
  const stories = artwork.details.filter((item) => ["Makna", "Deskripsi"].includes(item.label));
  const specs = [
    { label: "Tema", value: getDetail("Tema") },
    { label: "Tahun", value: getDetail("Tahun") },
    { label: "Teknik", value: getDetail("Teknik") },
    { label: "Berat kirim", value: `${(artwork.weight_gram / 1000).toLocaleString("id-ID")} kg` },
    { label: "Ukuran", value: getDetail("Ukuran") },
  ].filter((spec) => spec.value); // yang kosong tidak ditampilkan

  return (
    <div className="detail-page">
      {/* Kembali ke daftar koleksi (pengunjung: /koleksi, pembeli: /akun/koleksi) */}
      <Link href={basePath} className="button button-ghost detail-back">
        <Icon name="left" size={18} />
        Kembali ke Koleksi
      </Link>
      <div className="breadcrumbs">
        <Link href={basePath}>Koleksi</Link>
        <span>/</span>
        <strong>{artwork.title}</strong>
      </div>

      <section className="product-detail">
        <ArtworkGallery images={artwork.images} title={artwork.title} />

        <div className="detail-info">
          <span className="eyebrow">{artwork.category}</span>
          <h1>{artwork.title}</h1>
          <p className="artist-link">
            karya <strong>{artwork.artist}</strong>
          </p>
          {stories.map((story, index) => (
            <p className="detail-description" key={index}>
              {story.value}
            </p>
          ))}

          <div className="art-specs">
            {specs.map((spec) => (
              <div key={spec.label}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
            <div>
              <span>Ketersediaan</span>
              <strong className={sold || artwork.held ? "" : "available-dot"}>
                {sold ? "Terjual" : artwork.held ? "Pending" : "Tersedia"}
              </strong>
            </div>
          </div>

          <Link href={termsHref} className="certificate">
            <Icon name="shield" size={30} />
            <div>
              <strong>Sertifikat keaslian: termasuk</strong>
              <span>Diverifikasi oleh UKS</span>
            </div>
            <Icon name="right" />
          </Link>

          <div className="detail-price">
            <span>Harga</span>
            <strong>{formatRupiah(artwork.price)}</strong>
            <small>Packing kayu · Ongkir otomatis saat pembayaran</small>
          </div>

          <ShippingNotice termsHref={termsHref} />

          {artwork.held && (
            <p role="status">
              Karya ini sedang menunggu pembayaran, jadi belum bisa dipesan. Kalau pesanannya batal atau kedaluwarsa,
              karyanya bisa dipesan lagi.{" "}
              {inAccount && <Link href="/akun/pesanan">Itu pesananmu? Cek Pesanan Saya.</Link>}
            </p>
          )}

          <div className="detail-actions">
            {sold || artwork.held ? (
              <button type="button" className="button button-primary" disabled>
                {sold ? "Karya sudah terjual" : "Menunggu pembayaran"}
              </button>
            ) : (
              <>
                {/* Keranjang hanya untuk pembeli yang sudah di dalam akun */}
                {inAccount && <AddToCartButton artworkId={artwork.id} initialInCart={inCart} />}
                <form action={buyNowAction.bind(null, artwork.id)}>
                  <button type="submit" className="button button-primary">
                    Beli Sekarang
                    <Icon name="arrow" size={18} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
