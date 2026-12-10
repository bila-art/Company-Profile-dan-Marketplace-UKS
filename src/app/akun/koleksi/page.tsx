import type { Metadata } from "next";
import CatalogContent from "@/components/catalog/CatalogContent";

export const metadata: Metadata = { title: "Koleksi" };

// Tab Koleksi di akun pembeli. Isinya sama dengan halaman Koleksi pengunjung.
export default function AccountCollectionPage() {
  return (
    <>
      <h1>
        <em>Koleksi</em>
      </h1>
      <CatalogContent basePath="/akun/koleksi" />
    </>
  );
}
