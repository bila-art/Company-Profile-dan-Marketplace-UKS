// Tipe data pengguna, sesuai kolom tabel users dan enum user_role

export type UserRole = "BUYER" | "ADMIN";

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
};
