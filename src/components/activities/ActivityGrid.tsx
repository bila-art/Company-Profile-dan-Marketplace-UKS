"use client";

import { useState } from "react";
import type { ActivityCardData } from "@/lib/types/content";
import ActivityCard from "./ActivityCard";
import ActivityModal from "./ActivityModal";

type ActivityGridProps = {
  activities: ActivityCardData[];
  className: string; // "events-grid" (Galeri) atau "home-events-row" (Beranda)
};

// Daftar kartu kegiatan + pop-up detail.
// "use client" karena menyimpan state kegiatan yang sedang dibuka.
export default function ActivityGrid({ activities, className }: ActivityGridProps) {
  const [selected, setSelected] = useState<ActivityCardData | null>(null);

  return (
    <>
      <div className={className}>
        {activities.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} onOpen={setSelected} />
        ))}
      </div>
      {selected && <ActivityModal activity={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
