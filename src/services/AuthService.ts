import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  exchangeCodeForSession,
  fetchSessionUser,
  fetchUserProfile,
  removeStorageFiles,
  requestGoogleLoginUrl,
  signInWithPassword,
  signOut,
  updateUserProfileFields,
  uploadAvatarFile,
} from "@/gateways/SupabaseGateway";
import type { UserProfile, UserProfileUpdate } from "@/lib/types/auth";
import { AVATAR_TYPES, MAX_AVATAR_BYTES, MAX_NAME_LENGTH } from "@/lib/utils/avatar";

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

// Edit Profil pembeli. Mengembalikan pesan error, atau null bila berhasil.
// - Siapa yang diubah selalu dari sesi login di server, bukan dari data kiriman browser.
// - Hanya full_name dan avatar_url yang pernah disentuh. Email TIDAK PERNAH diubah:
//   kalaupun browser mengirim field "email", fungsi ini tidak membacanya.
export async function updateMyProfile(fullName: string, avatar: File | null): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user) return "Kamu harus login dulu.";
  if (user.role !== "BUYER") return "Edit profil hanya untuk akun pembeli.";

  // 1) Validasi nama
  const name = fullName.replace(/\s+/g, " ").trim(); // rapikan spasi ganda / baris baru
  if (!name) return "Nama lengkap wajib diisi.";
  if (name.length > MAX_NAME_LENGTH) return `Nama maksimal ${MAX_NAME_LENGTH} karakter.`;

  const changes: UserProfileUpdate = { full_name: name };

  // 2) Foto baru (opsional): cek jenis dan ukurannya, lalu unggah ke Storage
  let newAvatarUrl: string | null = null;
  if (avatar && avatar.size > 0) {
    const ext = AVATAR_TYPES[avatar.type];
    if (!ext) return "Foto harus berformat JPEG, PNG, atau WebP.";
    if (avatar.size > MAX_AVATAR_BYTES) return "Ukuran foto maksimal 1 MB.";

    // Folder = id pembeli, nama file diacak supaya foto lama di cache browser tidak ikut tampil
    const path = `avatars/${user.id}/${crypto.randomUUID()}.${ext}`;
    newAvatarUrl = await uploadAvatarFile(path, await avatar.arrayBuffer(), avatar.type);
    if (!newAvatarUrl) return "Foto gagal diunggah. Coba lagi, ya.";
    changes.avatar_url = newAvatarUrl;
  }

  // 3) Simpan ke tabel users
  if (!(await updateUserProfileFields(user.id, changes))) return "Profil gagal disimpan. Coba lagi, ya.";

  // 4) Foto lama (bila milik bucket kita, bukan foto Google) dihapus supaya Storage tidak menumpuk
  if (newAvatarUrl && user.avatar_url) await removeStorageFiles([user.avatar_url]);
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
