"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatRupiah } from "@/lib/utils/formatRupiah";
import type { Artwork } from "@/lib/types/artwork";

// Carousel "Koleksi Pilihan" di Beranda. Datanya dari tabel artworks.
export default function FeaturedCarousel({ artworks }: { artworks: Artwork[] }) {
  const [current, setCurrent] = useState(0); // index karya yang sedang di tengah
  const total = artworks.length;
  const active = artworks[current] ?? artworks[0];

  if (!active) return <p className="section-intro">Belum ada karya yang dipajang.</p>;

  // Posisi kartu relatif terhadap kartu aktif (untuk animasi CSS)
  const positionClass = (index: number) =>
    index === current ? "current" : index < current ? "before" : "after";

  return (
    <>
      <div className="carousel">
        {artworks.map((art, index) => (
          <button
            key={art.id}
            className={`carousel-card ${positionClass(index)}`}
            onClick={() => setCurrent(index)}
          >
            <img src={art.images[0]} alt={art.title} />
            <span className="card-number">0{index + 1}</span>
          </button>
        ))}
      </div>

      <div className="featured-info">
        <button
          className="round-arrow"
          aria-label="Sebelumnya"
          onClick={() => setCurrent((current + total - 1) % total)}
        >
          <Icon name="left" />
        </button>
        <div>
          <span>{active.artist}</span>
          <h3>
            <Link href={`/koleksi/${active.id}`}>{active.title}</Link>
          </h3>
          <strong>{formatRupiah(active.price)}</strong>
        </div>
        <button
          className="round-arrow filled"
          aria-label="Berikutnya"
          onClick={() => setCurrent((current + 1) % total)}
        >
          <Icon name="right" />
        </button>
      </div>
    </>
  );
}
