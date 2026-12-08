"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatRupiah } from "@/lib/utils/formatRupiah";

// CONTOH SEMENTARA dari desain Figma.
// Di Pertemuan 2 (katalog), data ini diganti dengan karya dari tabel artworks.
const FEATURED_SAMPLE = [
  { id: 1, title: "Taman Biru", artist: "[Nama Seniman]", image: "/assets/painting-blue-flowers.jpg", price: 1250000 },
  { id: 4, title: "Rambut Samudra", artist: "[Nama Seniman]", image: "/assets/painting-orange-hair.jpg", price: 2100000 },
  { id: 2, title: "Setelah Hujan", artist: "[Nama Seniman]", image: "/assets/painting-raincoat.jpg", price: 1350000 },
];

// Carousel "Koleksi Pilihan" di Beranda
export default function FeaturedCarousel() {
  const [current, setCurrent] = useState(0); // index karya yang sedang di tengah
  const total = FEATURED_SAMPLE.length;
  const active = FEATURED_SAMPLE[current];

  // Posisi kartu relatif terhadap kartu aktif (untuk animasi CSS)
  const positionClass = (index: number) =>
    index === current ? "current" : index < current ? "before" : "after";

  return (
    <>
      <div className="carousel">
        {FEATURED_SAMPLE.map((art, index) => (
          <button
            key={art.id}
            className={`carousel-card ${positionClass(index)}`}
            onClick={() => setCurrent(index)}
          >
            <img src={art.image} alt={art.title} />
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
            <Link href="/koleksi">{active.title}</Link>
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
