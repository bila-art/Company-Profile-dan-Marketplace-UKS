import type { Metadata } from "next";
import { Suspense } from "react";
import ArtworkList from "@/components/admin/ArtworkList";
import KaryaTabs from "@/components/admin/KaryaTabs";
import { getAdminArtworks } from "@/services/AdminArtworkService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Kelola Karya" };

async function ArtworkListContent() {
  await requireAdminPage();
  const all = await getAdminArtworks();
  // Karya aktif = belum diarsipkan (apa pun status transaksinya)
  const active = all.filter((artwork) => !artwork.isArchived);
  const archivedCount = all.length - active.length;
  return (
    <ArtworkList
      artworks={active}
      archived={false}
      topBar={<KaryaTabs active="aktif" activeCount={active.length} archivedCount={archivedCount} />}
    />
  );
}

export default function AdminArtworksPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Kelola <em>Karya</em>
          </h2>
          <p>Kelola karya, harga tetap, stok, dan data pengiriman.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat karya...</p>}>
        <ArtworkListContent />
      </Suspense>
    </>
  );
}
