"use client";

import { useState } from "react";
import type { ActivityCardData } from "@/lib/types/content";
import ActivityEmptyState from "./ActivityEmptyState";
import ActivityGrid from "./ActivityGrid";

type ActivityTabsProps = {
  activities: ActivityCardData[];
};

// Tab "Akan Datang" / "Sudah Lewat" di halaman Galeri Kegiatan
export default function ActivityTabs({ activities }: ActivityTabsProps) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  // Saring kegiatan sesuai tab yang dipilih
  const shownActivities = activities.filter((activity) => activity.period === tab);

  return (
    <>
      <div className="category-row events-tabs">
        <button className={tab === "upcoming" ? "active" : ""} onClick={() => setTab("upcoming")}>
          Akan Datang
        </button>
        <button className={tab === "past" ? "active" : ""} onClick={() => setTab("past")}>
          Sudah Lewat
        </button>
      </div>
      {shownActivities.length > 0 ? (
        <ActivityGrid activities={shownActivities} className="events-grid" />
      ) : (
        <ActivityEmptyState compact />
      )}
    </>
  );
}
