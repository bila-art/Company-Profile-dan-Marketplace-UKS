"use client";

import { useState } from "react";

// Gambar utama + gambar kecil. Klik gambar kecil untuk menggantinya.
export default function ArtworkGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="detail-gallery">
      <div className="main-art">
        <img src={images[selected] ?? images[0]} alt={title} />
      </div>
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
