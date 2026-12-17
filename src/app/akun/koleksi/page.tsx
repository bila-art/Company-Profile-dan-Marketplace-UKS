import type { Metadata } from "next";
import { Suspense } from "react";
import CatalogContent from "@/components/catalog/CatalogContent";

export const metadata: Metadata = { title: "Koleksi" };

// Tab Koleksi di akun pembeli. Isinya sama dengan halaman Koleksi pengunjung.
export default function AccountCollectionPage() {
  return (
    <>
      <h1>
        <em>Koleksi</em>
      </h1>
      {/* Status karya dibaca saat halaman dibuka, jadi perlu Suspense */}
      <Suspense fallback={<p>Memuat koleksi...</p>}>
        <CatalogContent basePath="/akun/koleksi" />
      </Suspense>
    </>
  );
}
