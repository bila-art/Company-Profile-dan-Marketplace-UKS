import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ArtworkList from "@/components/admin/ArtworkList";
import KaryaTabs from "@/components/admin/KaryaTabs";
import Icon from "@/components/ui/Icon";
import { getAdminArtworks } from "@/services/AdminArtworkService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Kelola Karya" };

async function ArtworkListContent() {
  await requireAdminPage();
  const all = await getAdminArtworks();
  // Karya aktif = AVAILABLE, arsip = SOLD
  const active = all.filter((artwork) => artwork.status === "AVAILABLE");
  const archivedCount = all.length - active.length;
  return (
    <>
      <KaryaTabs active="aktif" activeCount={active.length} archivedCount={archivedCount} />
      <ArtworkList artworks={active} archived={false} />
    </>
  );
}

export default function AdminArtworksPage() {
  return (
    <>
      <div className="ac-page-head cms-head-row">
        <div>
          <h2>
            Kelola <em>Karya</em>
          </h2>
          <p>Kelola karya, harga tetap, stok, dan data pengiriman.</p>
        </div>
        <Link href="/admin/karya/baru" className="ac-button primary">
          <Icon name="plus" size={16} /> Tambah Karya
        </Link>
      </div>
      <Suspense fallback={<p>Memuat karya...</p>}>
        <ArtworkListContent />
      </Suspense>
    </>
  );
}
