import Icon from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import type { ActivityCardData } from "@/lib/types/content";
import { statusClass } from "./ActivityCard";

type ActivityModalProps = {
  activity: ActivityCardData;
  onClose: () => void;
};

// Pop-up detail kegiatan
export default function ActivityModal({ activity, onClose }: ActivityModalProps) {
  return (
    <div className="event-modal-wrap" role="dialog" aria-modal="true" aria-labelledby="event-title">
      <button className="event-modal-backdrop" onClick={onClose} aria-label="Tutup detail kegiatan" />
      <div className="event-modal">
        <div className="event-modal-poster">
          <img src={activity.image_url || "/assets/dance-stage.jpg"} alt={activity.title} />
          <span className={`event-status ${statusClass(activity)}`}>{activity.statusLabel}</span>
        </div>
        <div className="event-modal-content">
          <button className="event-modal-close" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
          <h2 id="event-title">{activity.title}</h2>
          <div className="event-modal-meta">
            <p>
              <Icon name="calendar" size={18} />
              <span>
                <small>TANGGAL</small>
                <strong>
                  {activity.dateLabel}
                  {activity.endDateLabel && ` - ${activity.endDateLabel}`}
                </strong>
              </span>
            </p>
            {activity.location && (
              <p>
                <Icon name="pin" size={18} />
                <span>
                  <small>LOKASI</small>
                  <strong>{activity.location}</strong>
                </span>
              </p>
            )}
          </div>
          {activity.description && (
            <p className="event-modal-description">{activity.description}</p>
          )}
          <div className="event-modal-actions">
            <Button variant="outline" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
