import { notFound } from "next/navigation";
import { getArtworkById } from "@/services/CatalogService";
import ArtworkDetail from "./ArtworkDetail";

type ArtworkDetailContentProps = {
  params: Promise<{ id: string }>; // id diambil dari alamat, contoh /koleksi/abc-123
  basePath: string;
};

// Ambil karya sesuai id, lalu tampilkan. Dipakai halaman detail pengunjung dan pembeli.
export default async function ArtworkDetailContent({ params, basePath }: ArtworkDetailContentProps) {
  const { id } = await params;
  const artwork = await getArtworkById(id);
  if (!artwork) notFound(); // karya tidak ada -> halaman 404

  return <ArtworkDetail artwork={artwork} basePath={basePath} />;
}
