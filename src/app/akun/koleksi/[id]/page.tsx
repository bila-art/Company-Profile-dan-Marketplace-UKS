import type { Metadata } from "next";
import { Suspense } from "react";
import ArtworkDetailContent from "@/components/catalog/ArtworkDetailContent";

export const metadata: Metadata = { title: "Detail Karya" };

// Detail karya di dalam akun pembeli (menu akun tetap tampil)
export default function AccountArtworkPage({ params, searchParams }: PageProps<"/akun/koleksi/[id]">) {
  return (
    <div className="account-detail-view">
      <Suspense fallback={<p>Memuat karya...</p>}>
        <ArtworkDetailContent params={params} searchParams={searchParams} basePath="/akun/koleksi" />
      </Suspense>
    </div>
  );
}
