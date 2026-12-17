import type { UserProfile } from "@/lib/types/auth";
import Avatar from "./Avatar";
import ProfileEditForm from "./ProfileEditForm";

// Isi tab Profil Saya
export default function ProfileView({ user }: { user: UserProfile }) {
  const name = user.full_name || user.email;

  return (
    <>
      <h1>
        Profil <em>Saya</em>
      </h1>
      <div className="profile-card">
        <Avatar name={name} url={user.avatar_url} />
        <h2>{name}</h2>
        <span>{user.email}</span>
      </div>
      {/* Tombol Edit Profil dan formnya ada di komponen client, karena punya state */}
      <ProfileEditForm fullName={user.full_name ?? ""} email={user.email} />
    </>
  );
}
