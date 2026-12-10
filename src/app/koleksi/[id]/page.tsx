import type { Metadata } from "next";
import { Suspense } from "react";
import ArtworkDetailContent from "@/components/catalog/ArtworkDetailContent";

export const metadata: Metadata = { title: "Detail Karya" };

// Halaman detail karya untuk pengunjung
export default function ArtworkPage({ params }: PageProps<"/koleksi/[id]">) {
  return (
    <main className="section-pad">
      <Suspense fallback={<p>Memuat karya...</p>}>
        <ArtworkDetailContent params={params} basePath="/koleksi" />
      </Suspense>
    </main>
  );
}
