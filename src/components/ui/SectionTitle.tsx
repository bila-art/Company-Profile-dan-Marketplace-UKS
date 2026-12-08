import type { ReactNode } from "react";

type SectionTitleProps = {
  children: ReactNode;
  eyebrow?: string; // teks kecil di atas judul
  accent?: string; // kata yang diberi gaya tulisan tangan (Caveat)
  center?: boolean;
};

// Judul section sesuai gaya Figma: "Koleksi <em>Pilihan</em>"
export default function SectionTitle({ children, eyebrow, accent, center = false }: SectionTitleProps) {
  return (
    <div className={`section-heading ${center ? "center" : ""}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>
        {children} {accent && <em>{accent}</em>}
      </h2>
    </div>
  );
}
