"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Gambar karya. Ketuk untuk memperbesar; gambar kecil untuk mengganti gambar.
export default function ArtworkGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(false);

  return (
    <div className="detail-gallery">
      <button type="button" className={`main-art ${zoom ? "zoom" : ""}`} onClick={() => setZoom(!zoom)}>
        <img src={images[selected] ?? images[0]} alt={title} />
        <span>
          <Icon name="search" /> {zoom ? "Ketuk untuk perkecil" : "Ketuk untuk perbesar"}
        </span>
      </button>
      {images.length > 1 && (
        <div className="detail-thumbs">
          {images.map((image, index) => (
            <button
              type="button"
              key={image}
              className={index === selected ? "active" : ""}
              onClick={() => setSelected(index)}
              aria-label={`Gambar ${index + 1}`}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
