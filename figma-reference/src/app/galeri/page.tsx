import type { Metadata } from "next";
import ActivityTabs from "@/components/activities/ActivityTabs";
import { getActivities } from "@/services/ContentService";

export const metadata: Metadata = { title: "Galeri Kegiatan" };

// Halaman Galeri Kegiatan: semua data dari tabel activities
export default async function GalleryPage() {
  const activities = await getActivities();

  return (
    <main className="events-page">
      <section className="events-hero catalog-head">
        <h1>
          Galeri <em>Kegiatan</em>
        </h1>
        <p>Temukan jadwal pameran, pertunjukan, dan kegiatan kreatif terbaru dari UKS.</p>
      </section>
      <section className="events-content section-pad">
        {/* Tab dan pop-up detail ada di komponen client */}
        <ActivityTabs activities={activities} />
      </section>
    </main>
  );
}
