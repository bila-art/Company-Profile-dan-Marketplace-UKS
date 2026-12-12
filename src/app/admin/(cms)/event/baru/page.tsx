import type { Metadata } from "next";
import { Suspense } from "react";
import ActivityForm from "@/components/admin/ActivityForm";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Tambah Kegiatan" };

async function NewActivity() {
  await requireAdminPage();
  return <ActivityForm />;
}

export default function NewActivityPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Tambah <em>Kegiatan</em>
          </h2>
          <p>Isi judul, tanggal, deskripsi, dan poster kegiatan UKS.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat form...</p>}>
        <NewActivity />
      </Suspense>
    </>
  );
}
