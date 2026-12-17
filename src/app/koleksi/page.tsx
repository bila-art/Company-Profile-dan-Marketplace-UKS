import type { Metadata } from "next";
import { Suspense } from "react";
import CatalogContent from "@/components/catalog/CatalogContent";

export const metadata: Metadata = { title: "Koleksi" };

// Halaman Koleksi untuk pengunjung
export default function CollectionsPage() {
  return (
    <main className="catalog-page">
      <section className="catalog-head">
        <h1>
          <em>Koleksi</em>
        </h1>
        <p>Lukisan dan kriya orisinal karya mahasiswa UKS.</p>
      </section>
      {/* Status karya dibaca saat halaman dibuka, jadi perlu Suspense */}
      <Suspense fallback={<p className="section-pad">Memuat koleksi...</p>}>
        <CatalogContent basePath="/koleksi" />
      </Suspense>
    </main>
  );
}
