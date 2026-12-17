import type { Metadata } from "next";
import { Suspense } from "react";
import CertificateContent from "@/components/catalog/CertificateContent";

export const metadata: Metadata = { title: "Sertifikat Keaslian" };

// Sertifikat keaslian di dalam akun pembeli (menu akun tetap tampil, tombol Kembali tetap di dalam akun)
export default function AccountCertificatePage({ params, searchParams }: PageProps<"/akun/koleksi/[id]/sertifikat">) {
  return (
    <div className="account-detail-view">
      <Suspense fallback={<p>Memuat sertifikat...</p>}>
        <CertificateContent params={params} searchParams={searchParams} basePath="/akun/koleksi" />
      </Suspense>
    </div>
  );
}
