import type { UserProfile } from "@/lib/types/auth";
import ProfileEditForm from "./ProfileEditForm";

// Isi tab Profil Saya: langsung berupa form edit profil (foto, nama, email)
export default function ProfileView({ user }: { user: UserProfile }) {
  const name = user.full_name || user.email;

  return (
    <>
      <h1>
        Profil <em>Saya</em>
      </h1>
      {/* Form-nya komponen client, karena punya state (nama, foto baru, pesan) */}
      <ProfileEditForm fullName={user.full_name ?? ""} email={user.email} displayName={name} avatarUrl={user.avatar_url} />
    </>
  );
}
