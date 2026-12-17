import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { Artwork } from "@/lib/types/artwork";

type ArtworkCardProps = {
  artwork: Artwork;
  basePath: string; // "/koleksi" (pengunjung) atau "/akun/koleksi" (pembeli)
};

// Kartu satu karya di daftar koleksi
export default function ArtworkCard({ artwork, basePath }: ArtworkCardProps) {
  const href = `${basePath}/${artwork.id}`;
  const sold = artwork.status === "SOLD";

  return (
    <article className="product-card">
      <Link href={href} className="product-image">
        <img src={artwork.images[0]} alt={artwork.title} />
        <span className={`status ${sold ? "sold" : artwork.held ? "limited" : "available"}`}>
          {sold ? "Terjual" : artwork.held ? "Pending" : "Tersedia"}
        </span>
      </Link>
      <div className="product-info">
        <span>{artwork.category}</span>
        <h3>
          <Link href={href}>{artwork.title}</Link>
        </h3>
        <p>karya {artwork.artist}</p>
        <div>
          <span className="product-price">
            <strong>{formatRupiah(artwork.price)}</strong>
          </span>
          <Link href={href} className="product-link" aria-label={`Lihat ${artwork.title}`}>
            <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </article>
  );
}
