import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ActivityForm from "@/components/admin/ActivityForm";
import { requireAdminPage } from "@/services/AuthService";
import { getActivityForEdit } from "@/services/ContentService";

export const metadata: Metadata = { title: "Ubah Kegiatan" };

async function EditActivity({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const activity = await getActivityForEdit(id);
  if (!activity) notFound();

  // key = id: berpindah ke kegiatan lain selalu memulai form dari awal
  return <ActivityForm key={activity.id} initial={activity} />;
}

export default function EditActivityPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <Link href="/admin/event" className="cms-link cms-back">
        <Icon name="left" size={15} /> Kembali ke Kelola Event
      </Link>
      <div className="ac-page-head">
        <div>
          <h2>
            Ubah <em>Kegiatan</em>
          </h2>
          <p>Perbarui data kegiatan. Perubahan langsung tampil di situs setelah disimpan.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat kegiatan...</p>}>
        <EditActivity params={params} />
      </Suspense>
    </>
  );
}
