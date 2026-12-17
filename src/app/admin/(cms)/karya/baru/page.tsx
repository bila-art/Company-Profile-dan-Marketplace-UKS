import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { Suspense } from "react";
import ArtworkForm from "@/components/admin/ArtworkForm";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Tambah Karya" };

async function NewArtwork() {
  await requireAdminPage();
  return <ArtworkForm />;
}

export default function NewArtworkPage() {
  return (
    <>
      <Link href="/admin/karya" className="cms-link cms-back">
        <Icon name="left" size={15} /> Kembali ke Kelola Karya
      </Link>
      <div className="ac-page-head">
        <div>
          <h2>
            Tambah <em>Karya</em>
          </h2>
          <p>Tambahkan detail karya dan informasi kemasan dengan lengkap.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat form...</p>}>
        <NewArtwork />
      </Suspense>
    </>
  );
}
