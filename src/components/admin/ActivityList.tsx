"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import type { ActivityCardData } from "@/lib/types/content";
import { paginate } from "@/lib/utils/pagination";
import DeleteActivityButton from "./DeleteActivityButton";
import Pagination from "./Pagination";

// Kategori kegiatan. Statusnya dihitung ContentService dari tanggal kegiatan.
const CATEGORIES = ["Semua", "Segera", "Akan datang", "Selesai"] as const;
type Category = (typeof CATEGORIES)[number];

// Daftar kegiatan di panel Admin. Pencarian berjalan langsung di browser
// (jumlah kegiatan UKS sedikit), jadi tidak perlu memuat ulang halaman.
export default function ActivityList({ activities }: { activities: ActivityCardData[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("Semua");
  const [page, setPage] = useState(1);

  const keyword = query.trim().toLowerCase();
  const countOf = (name: Category) => (name === "Semua" ? activities.length : activities.filter((a) => a.statusLabel === name).length);
  const shown = activities.filter(
    (activity) =>
      (category === "Semua" || activity.statusLabel === category) &&
      (!keyword || activity.title.toLowerCase().includes(keyword) || (activity.description ?? "").toLowerCase().includes(keyword))
  );
  const paged = paginate(shown, page, 8); // 8 kegiatan per halaman

  return (
    <div>
      {/* Pencarian, tombol Tambah, dan kategori menempel di atas saat halaman di-scroll */}
      <div className="cms-sticky-bar">
      <div className="cms-event-bar">
        <label className="ac-search">
          <Icon name="search" size={17} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1); // mengubah pencarian selalu kembali ke halaman 1
            }}
            placeholder="Cari judul atau deskripsi..."
            aria-label="Cari kegiatan"
          />
        </label>
        <Link href="/admin/event/baru" className="ac-button primary cms-add-btn">
          <Icon name="plus" size={16} /> Tambah Kegiatan
        </Link>
      </div>

      {/* Tab kategori: Semua | Segera | Akan datang | Selesai */}
      <nav className="cms-subtabs" aria-label="Kategori kegiatan">
        {CATEGORIES.map((name) => (
          <button
            key={name}
            type="button"
            className={category === name ? "active" : ""}
            onClick={() => {
              setCategory(name);
              setPage(1); // ganti kategori selalu kembali ke halaman 1
            }}
          >
            {name} <span>{countOf(name)}</span>
          </button>
        ))}
      </nav>
      </div>

      <section className="ac-panel ac-list-panel">
      {shown.length === 0 ? (
        <div className="ac-artwork-empty">
          <span>
            <Icon name="calendar" size={22} />
          </span>
          <strong>{activities.length === 0 ? "Belum ada kegiatan" : "Kegiatan tidak ditemukan"}</strong>
          <p>
            {activities.length === 0
              ? "Klik Tambah Kegiatan untuk memasukkan kegiatan pertama."
              : "Coba ubah kata kunci pencarian."}
          </p>
        </div>
      ) : (
        <ul className="cms-event-list">
          {paged.items.map((activity) => (
            <li key={activity.id} className="cms-event-item">
              <img src={activity.image_url || "/assets/dance-stage.jpg"} alt={activity.title} />
              <div className="cms-event-info">
                <span className={`cms-event-status ${activity.period}`}>{activity.statusLabel}</span>
                <h3>{activity.title}</h3>
                <small>
                  <Icon name="calendar" size={13} /> {activity.dateLabel}
                </small>
                {activity.description && <p>{activity.description}</p>}
              </div>
              <div className="cms-event-actions">
                <Link href={`/admin/event/${activity.id}`} className="ac-artwork-edit">
                  <Icon name="edit" size={15} /> Ubah
                </Link>
                <DeleteActivityButton id={String(activity.id)} title={activity.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={paged.page} totalPages={paged.totalPages} onPage={setPage} />
      </section>
    </div>
  );
}
