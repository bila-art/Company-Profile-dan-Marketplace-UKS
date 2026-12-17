import type { Metadata } from "next";
import { Suspense } from "react";
import ArtworkList from "@/components/admin/ArtworkList";
import KaryaTabs from "@/components/admin/KaryaTabs";
import { getAdminArtworks } from "@/services/AdminArtworkService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Arsip Karya" };

async function ArchiveContent() {
  await requireAdminPage();
  const all = await getAdminArtworks();
  const archived = all.filter((artwork) => artwork.isArchived);
  return (
    <ArtworkList
      artworks={archived}
      archived
      topBar={<KaryaTabs active="arsip" activeCount={all.length - archived.length} archivedCount={archived.length} />}
    />
  );
}

export default function AdminArchivePage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Arsip <em>Karya</em>
          </h2>
          <p>Karya yang diarsipkan tidak tampil di katalog dan tidak bisa dibeli. Riwayat pesanannya tetap tersimpan.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat arsip...</p>}>
        <ArchiveContent />
      </Suspense>
    </>
  );
}
