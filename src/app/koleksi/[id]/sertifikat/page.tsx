import type { Metadata } from "next";
import { Suspense } from "react";
import CertificateContent from "@/components/catalog/CertificateContent";

export const metadata: Metadata = { title: "Sertifikat Keaslian" };

// Sertifikat keaslian karya untuk pengunjung
export default function CertificatePage({ params, searchParams }: PageProps<"/koleksi/[id]/sertifikat">) {
  return (
    <main>
      <Suspense fallback={<p className="section-pad">Memuat sertifikat...</p>}>
        <CertificateContent params={params} searchParams={searchParams} basePath="/koleksi" />
      </Suspense>
    </main>
  );
}
