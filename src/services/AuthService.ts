import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  exchangeCodeForSession,
  fetchSessionUser,
  fetchUserProfile,
  requestGoogleLoginUrl,
  signInWithPassword,
  signOut,
} from "@/gateways/SupabaseGateway";
import type { UserProfile } from "@/lib/types/auth";

// =========================================================
// AuthService: aturan login.
// - Pembeli masuk dengan Google.
// - Admin (hanya 1 akun) masuk dengan email + kata sandi.
// Semua fungsi di sini hanya berjalan di SERVER.
// =========================================================

// Setelah login di Google, pengguna dikembalikan ke /auth/callback
export async function startGoogleLogin(): Promise<string | null> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return requestGoogleLoginUrl(`${siteUrl}/auth/callback`);
}

export async function finishGoogleLogin(code: string): Promise<boolean> {
  return exchangeCodeForSession(code);
}

// Pengguna yang sedang login, atau null bila belum login
export async function getCurrentUser(): Promise<UserProfile | null> {
  const sessionUser = await fetchSessionUser();
  if (!sessionUser) return null;

  const profile = await fetchUserProfile(sessionUser.id);
  if (profile) return profile;

  // Baris di tabel users belum ada: anggap pembeli biasa (hak paling rendah)
  return {
    id: sessionUser.id,
    email: sessionUser.email,
    full_name: null,
    avatar_url: null,
    role: "BUYER",
  };
}

// Pengguna yang sedang login HANYA bila role-nya ADMIN, selain itu null.
// Dipakai di setiap Server Action Admin.
export async function getAdminUser(): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

// Penjagaan halaman Admin: bukan Admin -> dikembalikan ke halaman login Admin
export async function requireAdminPage(): Promise<UserProfile> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}

// Login Admin. Mengembalikan pesan error, atau null bila berhasil
export async function loginAdmin(email: string, password: string): Promise<string | null> {
  if (!email || !password) return "Email dan kata sandi wajib diisi.";

  const success = await signInWithPassword(email, password);
  if (!success) return "Email atau kata sandi salah.";

  // Kata sandi benar belum cukup: role-nya harus ADMIN
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") {
    await signOut();
    return "Akun ini tidak punya akses admin.";
  }
  return null;
}

// Halaman yang dituju sebelum diminta login (contoh: checkout), disimpan di cookie
const DESTINATION_COOKIE = "uks_tujuan";

export async function saveLoginDestination(path: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(DESTINATION_COOKIE, path, { httpOnly: true, sameSite: "lax", maxAge: 60 * 10 }); // 10 menit
}

// Ambil tujuan lalu hapus cookienya. Tanpa tujuan -> halaman akun
export async function takeLoginDestination(): Promise<string> {
  const cookieStore = await cookies();
  const path = cookieStore.get(DESTINATION_COOKIE)?.value;
  cookieStore.delete(DESTINATION_COOKIE);
  // Hanya alamat di dalam /akun yang diterima, supaya tidak bisa diarahkan ke situs lain
  return path?.startsWith("/akun/") ? path : "/akun";
}

export async function logout(): Promise<void> {
  await signOut();
}
