import type { UserProfile } from "@/lib/types/auth";
import Avatar from "./Avatar";

// Isi tab Profil Saya
export default function ProfileView({ user }: { user: UserProfile }) {
  const name = user.full_name || user.email;

  return (
    <>
      <h1>
        Profil <em>Saya</em>
      </h1>
      <Avatar name={name} url={user.avatar_url} />
      {/* Data berasal dari akun Google, jadi hanya bisa dibaca */}
      <div className="profile-form form-grid" style={{ margin: "24px 0" }}>
        <label>
          Nama Lengkap
          <input value={name} readOnly />
        </label>
        <label>
          Email
          <input value={user.email} readOnly />
        </label>
      </div>
      <p style={{ color: "var(--muted)" }}>Keranjang dan riwayat pesananmu segera hadir di sini.</p>
    </>
  );
}
