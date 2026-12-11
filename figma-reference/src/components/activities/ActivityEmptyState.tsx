import Icon from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";

type ActivityEmptyStateProps = {
  compact?: boolean;
  instagramLink?: string | null;
};

// Tampilan saat belum ada kegiatan
export default function ActivityEmptyState({ compact = false, instagramLink }: ActivityEmptyStateProps) {
  return (
    <div className={`event-empty-state ${compact ? "compact" : ""}`}>
      <span>
        <Icon name="calendar" size={30} />
      </span>
      <p>
        {compact
          ? "Belum ada kegiatan di sini."
          : "Belum ada kegiatan dalam waktu dekat. Pantau terus Instagram kami ya!"}
      </p>
      {!compact && instagramLink && (
        <ButtonLink href={instagramLink} external>
          Ikuti Instagram UKS
        </ButtonLink>
      )}
    </div>
  );
}
