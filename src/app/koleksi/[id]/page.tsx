import type { Metadata } from "next";
import { Suspense } from "react";
import ArtworkDetailContent from "@/components/catalog/ArtworkDetailContent";

export const metadata: Metadata = { title: "Detail Karya" };

// Halaman detail karya untuk pengunjung
export default function ArtworkPage({ params, searchParams }: PageProps<"/koleksi/[id]">) {
  return (
    <main>
      <Suspense fallback={<p className="section-pad">Memuat karya...</p>}>
        <ArtworkDetailContent params={params} searchParams={searchParams} basePath="/koleksi" />
      </Suspense>
    </main>
  );
}
