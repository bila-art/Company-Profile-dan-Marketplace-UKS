import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileContentForm from "@/components/admin/ProfileContentForm";
import { requireAdminPage } from "@/services/AuthService";
import { getProfileContentForAdmin } from "@/services/ContentService";

export const metadata: Metadata = { title: "Kelola Konten" };

async function ContentFormLoader() {
  await requireAdminPage();
  const values = await getProfileContentForAdmin();
  if (!values) return null;
  return <ProfileContentForm initial={values} />;
}

export default function AdminContentPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Kelola <em>Konten</em>
          </h2>
          <p>Ubah nama, tentang, visi, dan misi UKS. Perubahan langsung tampil di Beranda dan Tentang Kami.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat profil...</p>}>
        <ContentFormLoader />
      </Suspense>
    </>
  );
}
