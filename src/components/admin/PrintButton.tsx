"use client";

import Icon from "@/components/ui/Icon";

// Ekspor PDF sederhana: membuka dialog cetak browser (pilih "Simpan sebagai PDF").
// Menu, filter, dan tombol disembunyikan lewat CSS @media print.
export default function PrintButton() {
  return (
    <button type="button" className="ac-button cms-print-btn" onClick={() => window.print()}>
      <Icon name="up" size={16} /> Ekspor PDF
    </button>
  );
}
