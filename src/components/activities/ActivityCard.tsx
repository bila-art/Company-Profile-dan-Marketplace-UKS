import Icon from "@/components/ui/Icon";
import type { ActivityCardData } from "@/lib/types/content";

type ActivityCardProps = {
  activity: ActivityCardData;
  onOpen: (activity: ActivityCardData) => void; // dipanggil saat "Info Lengkap" diklik
};

// Kelas CSS badge status sesuai desain Figma
function statusClass(activity: ActivityCardData) {
  if (activity.period === "past") return "done";
  if (activity.statusLabel === "Segera") return "soon";
  return "";
}

// Kartu satu kegiatan (gambar, tanggal, judul, ringkasan)
export default function ActivityCard({ activity, onOpen }: ActivityCardProps) {
  return (
    <article className={`event-card ${activity.period === "past" ? "past" : ""}`}>
      <div className="event-card-image">
        <img src={activity.image_url || "/assets/dance-stage.jpg"} alt={activity.title} />
        <span className="event-date-badge">
          <strong>{activity.day}</strong>
          <small>{activity.month}</small>
        </span>
        <span className={`event-status ${statusClass(activity)}`}>{activity.statusLabel}</span>
      </div>
      <div className="event-card-body">
        <h3>{activity.title}</h3>
        <p className="event-meta">
          <Icon name="calendar" size={16} />
          {activity.dateLabel}
          {activity.endDateLabel && ` - ${activity.endDateLabel}`}
        </p>
        {activity.location && (
          <p className="event-meta">
            <Icon name="pin" size={16} />
            {activity.location}
          </p>
        )}
        {activity.description && <p className="event-description">{activity.description}</p>}
        <button className="event-link" onClick={() => onOpen(activity)}>
          Info Lengkap <span>→</span>
        </button>
      </div>
    </article>
  );
}

export { statusClass };
