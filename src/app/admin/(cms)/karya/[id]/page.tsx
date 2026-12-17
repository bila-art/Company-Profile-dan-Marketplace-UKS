import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArtworkForm from "@/components/admin/ArtworkForm";
import { getArtworkForEdit } from "@/services/AdminArtworkService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Ubah Karya" };

async function EditArtwork({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const artwork = await getArtworkForEdit(id);
  if (!artwork) notFound();

  // key = id: berpindah ke karya lain selalu memulai form dari awal
  return <ArtworkForm key={artwork.id} initial={artwork} />;
}

export default function EditArtworkPage({ params }: PageProps<"/admin/karya/[id]">) {
  return (
    <>
      <Link href="/admin/karya" className="cms-link cms-back">
        <Icon name="left" size={15} /> Kembali ke Kelola Karya
      </Link>
      <div className="ac-page-head">
        <div>
          <h2>
            Ubah <em>Karya</em>
          </h2>
          <p>Perbarui detail karya dan informasi kemasan. Perubahan langsung tampil di katalog setelah disimpan.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat karya...</p>}>
        <EditArtwork params={params} />
      </Suspense>
    </>
  );
}
