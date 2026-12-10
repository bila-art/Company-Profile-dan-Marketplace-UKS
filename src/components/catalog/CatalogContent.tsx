import { getArtworks } from "@/services/CatalogService";
import ArtworkCatalog from "./ArtworkCatalog";

// Isi katalog karya. Dipakai di /koleksi (pengunjung) DAN /akun/koleksi (pembeli),
// supaya keduanya selalu sama. Bedanya hanya alamat halaman detail (basePath).
export default async function CatalogContent({ basePath }: { basePath: string }) {
  const artworks = await getArtworks();
  return <ArtworkCatalog artworks={artworks} basePath={basePath} />;
}
