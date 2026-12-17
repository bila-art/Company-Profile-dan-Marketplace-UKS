// Tipe data pengguna, sesuai kolom tabel users dan enum user_role

export type UserRole = "BUYER" | "ADMIN";

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
};

// Kolom users yang BOLEH diubah pembeli lewat Edit Profil.
// Sengaja tanpa email: tipe ini membuat email tidak mungkin ikut terkirim ke database.
export type UserProfileUpdate = {
  full_name?: string;
  avatar_url?: string;
};
