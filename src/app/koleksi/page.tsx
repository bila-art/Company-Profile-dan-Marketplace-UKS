import type { Metadata } from "next";
import CatalogContent from "@/components/catalog/CatalogContent";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Koleksi" };

// Halaman Koleksi untuk pengunjung
export default function CollectionsPage() {
  return (
    <main className="section-pad" style={{ minHeight: "60vh", textAlign: "center" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)", marginBottom: 12 }}>
        Koleksi
      </h1>
      <CatalogContent />
      <div style={{ marginTop: 28 }}>
        <ButtonLink href="/" variant="outline" icon="arrow">
          Kembali ke Beranda
        </ButtonLink>
      </div>
    </main>
  );
}
