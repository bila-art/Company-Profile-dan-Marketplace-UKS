import type { Metadata } from "next";
import { Suspense } from "react";
import ActivityList from "@/components/admin/ActivityList";
import { requireAdminPage } from "@/services/AuthService";
import { getAdminActivities } from "@/services/ContentService";

export const metadata: Metadata = { title: "Kelola Event" };

async function ActivityListContent() {
  await requireAdminPage();
  const activities = await getAdminActivities();
  return <ActivityList activities={activities} />;
}

export default function AdminEventPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Kelola <em>Event</em>
          </h2>
          <p>Tambah, ubah, dan hapus kegiatan UKS. Perubahan langsung tampil di Beranda dan Galeri Kegiatan.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat kegiatan...</p>}>
        <ActivityListContent />
      </Suspense>
    </>
  );
}
