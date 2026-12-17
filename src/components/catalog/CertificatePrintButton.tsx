"use client";

import Icon from "@/components/ui/Icon";

// Membuka dialog cetak browser. Di dialog itu pembeli bisa memilih "Simpan sebagai PDF".
// Tanpa library tambahan: tampilan cetaknya diatur lewat CSS @media print.
export default function CertificatePrintButton() {
  return (
    <button type="button" className="button button-ghost" onClick={() => window.print()}>
      <Icon name="up" size={18} />
      Cetak / Simpan PDF
    </button>
  );
}
