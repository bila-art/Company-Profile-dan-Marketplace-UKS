"use client";

import { useState } from "react";

// Slot gambar tanda tangan. Kalau file PNG-nya belum ada di folder public/,
// slot dibiarkan kosong (hanya garis tanda tangan), tanpa gambar rusak.
export default function SignatureSlot({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false);

  return (
    <div className="cert-signature-slot">
      {!missing && <img src={src} alt={alt} onError={() => setMissing(true)} />}
    </div>
  );
}
