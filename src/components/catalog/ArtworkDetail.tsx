import Link from "next/link";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { Artwork } from "@/lib/types/artwork";
import ArtworkGallery from "./ArtworkGallery";
import ShippingNotice from "./ShippingNotice";

type ArtworkDetailProps = {
  artwork: Artwork;
  basePath: string;
};

// Tampilan detail satu karya
export default function ArtworkDetail({ artwork, basePath }: ArtworkDetailProps) {
  const sold = artwork.status === "SOLD";

  return (
    <div className="artwork-detail">
      <div className="breadcrumbs">
        <Link href={basePath}>Koleksi</Link>
        <span>/</span>
        <strong>{artwork.title}</strong>
      </div>

      <div className="artwork-detail-grid">
        <ArtworkGallery images={artwork.images} title={artwork.title} />

        <div className="detail-info">
          <span className="eyebrow">{artwork.category}</span>
          <h1>{artwork.title}</h1>
          <p className="artwork-artist">
            karya <strong>{artwork.artist}</strong>
          </p>

          {/* Keterangan dari kolom description, ditambah berat dan status */}
          <dl className="artwork-specs">
            {artwork.details.map((item, index) => (
              <div key={index}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
            <div>
              <dt>Berat kirim</dt>
              <dd>{(artwork.weight_gram / 1000).toLocaleString("id-ID")} kg</dd>
            </div>
            <div>
              <dt>Ketersediaan</dt>
              <dd>{sold ? "Terjual" : "Tersedia (hanya 1)"}</dd>
            </div>
          </dl>

          <div className="artwork-price">
            <strong>{formatRupiah(artwork.price)}</strong>
            <small>Sudah termasuk packing kayu. Ongkir dihitung saat checkout.</small>
          </div>

          <ShippingNotice />

          {/* Keranjang dibuat di Pertemuan 3 */}
          <button type="button" className="button button-primary" disabled>
            {sold ? "Karya sudah terjual" : "Keranjang segera hadir"}
          </button>
        </div>
      </div>
    </div>
  );
}
