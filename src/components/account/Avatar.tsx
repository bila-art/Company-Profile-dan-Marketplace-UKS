// Foto profil dari Google. Kalau tidak ada, pakai huruf pertama nama.
export default function Avatar({ name, url }: { name: string; url: string | null }) {
  if (!url) return <div className="profile-avatar">{name.charAt(0).toUpperCase()}</div>;
  return (
    <img
      className="profile-avatar"
      style={{ objectFit: "cover" }}
      src={url}
      alt={`Foto ${name}`}
      referrerPolicy="no-referrer"
    />
  );
}
