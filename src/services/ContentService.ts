import { cacheLife, cacheTag } from "next/cache";
import {
  createUploadTicket,
  deleteActivityRow,
  fetchActivities,
  fetchActivityById,
  fetchAdminActivities,
  fetchOrgProfile,
  fetchOrgProfileForAdmin,
  getPublicImageUrl,
  insertActivity,
  removeStorageFiles,
  saveOrgProfileFields,
  updateActivity,
} from "@/gateways/SupabaseGateway";
import type { AdminActionResult, UploadTicket } from "@/lib/types/artwork";
import type {
  Activity,
  ActivityCardData,
  ActivityEdit,
  OrgProfile,
  ProfileContactValues,
  ProfileContentValues,
  SaveActivityInput,
} from "@/lib/types/content";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/utils/artworkImages";
import { getAdminUser } from "./AuthService";

// =========================================================
// ContentService: logika bisnis konten Company Profile
// (Beranda, Tentang Kami, Galeri Kegiatan).
//
// "use cache" + cacheLife("minutes") artinya hasil query disimpan
// sementara (beberapa menit), jadi Supabase tidak di-query setiap
// kali ada pengunjung. Perubahan data dari Admin akan muncul
// setelah cache kedaluwarsa, ATAU langsung bila Server Action Admin
// memanggil updateTag("content") (lihat cacheTag di bawah).
// =========================================================

// Teks cadangan dari desain Figma, dipakai bila tabel org_profile masih kosong
const DEFAULT_PROFILE: OrgProfile = {
  id: 0,
  name: "UKM Seni Politeknik Negeri Padang",
  about:
    "UKM Seni Politeknik Negeri Padang adalah wadah mahasiswa untuk berkarya, bertumbuh, dan tampil. Karya kami mencakup lukisan, kriya, tari tradisional Minangkabau, musik, dan pantomim.",
  vision:
    "Menjadi wadah seni mahasiswa yang profesional, dikenal luas, dan mampu menghidupkan karya seni lewat ruang digital yang elegan dan terpercaya.",
  mission:
    "Mendukung seniman mahasiswa, memperkenalkan karya, menyediakan penjualan daring yang aman, dan membangun Dana Usaha UKS yang berkelanjutan.",
  email: null,
  phone: null,
  address: "Limau Manis, Padang, Sumatera Barat",
  instagram: null,
};

// Ambil profil organisasi. Kolom yang kosong di database diisi teks cadangan.
export async function getOrgProfile(): Promise<OrgProfile> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content"); // Admin memanggil updateTag("content") supaya perubahan langsung tampil

  const profile = await fetchOrgProfile();
  if (!profile) return DEFAULT_PROFILE;

  return {
    ...profile,
    name: profile.name || DEFAULT_PROFILE.name,
    about: profile.about || DEFAULT_PROFILE.about,
    vision: profile.vision || DEFAULT_PROFILE.vision,
    mission: profile.mission || DEFAULT_PROFILE.mission,
    address: profile.address || DEFAULT_PROFILE.address,
  };
}

// Ubah tanggal menjadi teks "YYYY-MM-DD" menurut zona waktu WIB (Asia/Jakarta)
function toJakartaDateString(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

// Kolom description kegiatan berisi baris berlabel di awal, contoh:
//   Lokasi: Aula PNP
//   Tanggal Selesai: 2026-12-22
//
//   (deskripsi bebas)
// Fungsi ini memecahnya kembali. Deskripsi lama tanpa label tetap terbaca utuh.
function parseActivityDescription(text: string | null): { location: string; endDate: string; body: string } {
  const lines = (text ?? "").split("\n");
  let location = "";
  let endDate = "";
  let i = 0;
  for (; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("Lokasi:")) location = line.slice(7).trim();
    else if (line.startsWith("Tanggal Selesai:")) endDate = line.slice(16).trim();
    else break;
  }
  return { location, endDate, body: lines.slice(i).join("\n").trim() };
}

// Kebalikannya: susun isian form menjadi satu teks description
function buildActivityDescription(location: string, endDate: string, body: string): string {
  const parts: string[] = [];
  if (location) parts.push(`Lokasi: ${location}`);
  if (endDate) parts.push(`Tanggal Selesai: ${endDate}`);
  return parts.length > 0 ? `${parts.join("\n")}\n\n${body}`.trim() : body;
}

// Olah 1 baris activities menjadi data kartu (tanggal, bulan, status)
function toActivityCard(activity: Activity, todayText: string): ActivityCardData {
  const detail = parseActivityDescription(activity.description);
  const date = new Date(activity.activity_date);
  const dateText = toJakartaDateString(date);
  const options = { timeZone: "Asia/Jakarta" } as const;

  // Hitung selisih hari antara tanggal kegiatan dan hari ini
  const diffDays = Math.round(
    (new Date(dateText).getTime() - new Date(todayText).getTime()) / (1000 * 60 * 60 * 24)
  );

  // Kegiatan baru dianggap selesai setelah tanggal selesainya lewat (atau tanggal mulai bila tanpa tanggal selesai)
  const lastDate = detail.endDate || dateText;
  const isPast = new Date(lastDate).getTime() < new Date(todayText).getTime();

  // Aturan status: sudah lewat = "Selesai", 0-7 hari lagi = "Segera", selebihnya "Akan datang"
  const period = isPast ? "past" : "upcoming";
  let statusLabel: ActivityCardData["statusLabel"] = "Akan datang";
  if (isPast) statusLabel = "Selesai";
  else if (diffDays <= 7) statusLabel = "Segera";

  return {
    ...activity,
    description: detail.body || null, // hanya isi deskripsi, lokasi & tanggal selesai dipisah
    location: detail.location || null,
    endDateLabel: detail.endDate
      ? new Date(detail.endDate).toLocaleDateString("id-ID", { ...options, dateStyle: "long" })
      : null,
    day: date.toLocaleDateString("id-ID", { ...options, day: "2-digit" }),
    month: date.toLocaleDateString("id-ID", { ...options, month: "short" }).toUpperCase(),
    dateLabel: date.toLocaleDateString("id-ID", { ...options, dateStyle: "long" }),
    period,
    statusLabel,
  };
}

// Ambil semua kegiatan yang sudah diolah menjadi data kartu
export async function getActivities(): Promise<ActivityCardData[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");

  const activities = await fetchActivities();
  const todayText = toJakartaDateString(new Date());
  return activities.map((activity) => toActivityCard(activity, todayText));
}

// Ambil kegiatan yang akan datang (paling dekat duluan), untuk Beranda
export async function getUpcomingActivities(limit: number): Promise<ActivityCardData[]> {
  const activities = await getActivities();
  return activities
    .filter((activity) => activity.period === "upcoming")
    .reverse() // data diurutkan terbaru dulu, dibalik agar yang paling dekat tampil pertama
    .slice(0, limit);
}

// =========================================================
// BAGIAN ADMIN: kelola Event, Konten (profil), dan Pengaturan (kontak).
// Setiap fungsi memeriksa role ADMIN lebih dulu, jadi pembeli yang memanggil
// Server Action-nya tetap ditolak. Data di sini TIDAK di-cache.
// =========================================================

const DENIED = "Akses ditolak. Hanya Admin Utama yang boleh melakukan ini.";

// Folder Storage untuk poster kegiatan (satu bucket dengan foto karya)
const ACTIVITY_PATH = /^activities\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

// ---------------------------------------------------------
// Kelola Event (tabel activities)
// ---------------------------------------------------------

// Daftar kegiatan untuk tabel Admin, tanggal terbaru dulu
export async function getAdminActivities(): Promise<ActivityCardData[]> {
  if (!(await getAdminUser())) return [];

  const activities = await fetchAdminActivities();
  const todayText = toJakartaDateString(new Date());
  return activities.map((activity) => toActivityCard(activity, todayText));
}

// Satu kegiatan untuk form ubah. null bila tidak ditemukan
export async function getActivityForEdit(id: string): Promise<ActivityEdit | null> {
  if (!(await getAdminUser())) return null;

  const activity = await fetchActivityById(id);
  if (!activity) return null;

  const detail = parseActivityDescription(activity.description);
  return {
    id: String(activity.id),
    values: {
      title: activity.title,
      activityDate: activity.activity_date.slice(0, 10), // "2026-12-20"
      endDate: detail.endDate,
      location: detail.location,
      description: detail.body,
    },
    imageUrl: activity.image_url,
  };
}

// Tiket unggah poster: browser Admin mengirim file langsung ke Storage dengan token ini
export async function prepareActivityUpload(file: {
  type: string;
  size: number;
}): Promise<{ error: string | null; ticket: UploadTicket | null }> {
  if (!(await getAdminUser())) return { error: DENIED, ticket: null };

  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "Poster harus berformat JPEG, PNG, atau WebP.", ticket: null };
  if (file.size > MAX_IMAGE_BYTES) return { error: "Ukuran poster maksimal 5 MB.", ticket: null };

  // Nama file diacak supaya tidak bentrok dan tidak bisa ditebak
  const ticket = await createUploadTicket(`activities/${crypto.randomUUID()}.${ext}`);
  if (!ticket) return { error: "Gagal menyiapkan unggah poster. Coba lagi, ya.", ticket: null };
  return { error: null, ticket };
}

// Tambah atau ubah kegiatan
export async function saveActivity(input: SaveActivityInput): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  // 1) Validasi isian (server selalu memeriksa ulang, walau form sudah memeriksa)
  const title = input.values.title.trim();
  const description = input.values.description.trim();
  const location = input.values.location.trim().replace(/\s+/g, " "); // 1 baris saja
  const date = input.values.activityDate;
  const endDate = input.values.endDate;

  if (!title) return { error: "Judul kegiatan wajib diisi." };
  if (title.length > 200) return { error: "Judul maksimal 200 karakter." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(date).getTime())) {
    return { error: "Tanggal kegiatan wajib dipilih." };
  }
  if (endDate && (!/^\d{4}-\d{2}-\d{2}$/.test(endDate) || Number.isNaN(new Date(endDate).getTime()))) {
    return { error: "Tanggal selesai tidak valid." };
  }
  if (endDate && endDate < date) return { error: "Tanggal selesai tidak boleh sebelum tanggal mulai." };
  if (location.length > 200) return { error: "Lokasi maksimal 200 karakter." };
  if (description.length > 2000) return { error: "Deskripsi maksimal 2000 karakter." };
  // Poster baru hanya boleh berasal dari tiket unggah kita (folder activities/, nama acak)
  if (input.imagePath && !ACTIVITY_PATH.test(input.imagePath)) {
    return { error: "Poster belum selesai diunggah." };
  }

  // 2) Tentukan alamat poster: baru, dihapus, atau tetap seperti semula
  const old = input.id ? await fetchActivityById(input.id) : null;
  if (input.id && !old) return { error: "Kegiatan tidak ditemukan." };

  let imageUrl = old?.image_url ?? null;
  if (input.imagePath) imageUrl = getPublicImageUrl(input.imagePath);
  else if (input.removeImage) imageUrl = null;

  // Lokasi & tanggal selesai ikut disimpan di kolom description (lihat buildActivityDescription)
  const fullDescription = buildActivityDescription(location, endDate, description);
  const fields = { title, description: fullDescription || null, image_url: imageUrl, activity_date: date };

  // 3) Simpan ke tabel activities
  const saved = input.id ? await updateActivity(input.id, fields) : await insertActivity(crypto.randomUUID(), fields);
  if (!saved) return { error: "Gagal menyimpan kegiatan. Coba lagi, ya." };

  // 4) Poster lama yang sudah tidak dipakai dihapus dari Storage
  if (old?.image_url && old.image_url !== imageUrl) await removeStorageFiles([old.image_url]);

  return { error: null, message: input.id ? "Kegiatan berhasil diperbarui." : "Kegiatan berhasil ditambahkan." };
}

// Hapus kegiatan beserta file posternya
export async function deleteActivity(id: string): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const activity = await fetchActivityById(id);
  if (!activity) return { error: "Kegiatan tidak ditemukan." };

  if (!(await deleteActivityRow(id))) return { error: "Gagal menghapus kegiatan. Coba lagi, ya." };
  if (activity.image_url) await removeStorageFiles([activity.image_url]);
  return { error: null, message: "Kegiatan sudah dihapus." };
}

// ---------------------------------------------------------
// Kelola Konten (org_profile: nama, tentang, visi, misi)
// ---------------------------------------------------------

// Isi form: data dari database, kolom kosong diisi teks yang sedang tampil di situs
export async function getProfileContentForAdmin(): Promise<ProfileContentValues | null> {
  if (!(await getAdminUser())) return null;

  const row = await fetchOrgProfileForAdmin();
  return {
    name: row?.name || DEFAULT_PROFILE.name || "",
    about: row?.about || DEFAULT_PROFILE.about || "",
    vision: row?.vision || DEFAULT_PROFILE.vision || "",
    mission: row?.mission || DEFAULT_PROFILE.mission || "",
  };
}

export async function saveProfileContent(values: ProfileContentValues): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const name = values.name.trim();
  const about = values.about.trim();
  const vision = values.vision.trim();
  const mission = values.mission.trim();

  if (!name) return { error: "Nama organisasi wajib diisi." };
  if (name.length > 150) return { error: "Nama organisasi maksimal 150 karakter." };
  if (!about) return { error: "Tentang Kami wajib diisi." };
  if (!vision) return { error: "Visi wajib diisi." };
  if (!mission) return { error: "Misi wajib diisi." };

  // Hanya 4 kolom ini yang diubah, kolom kontak tidak tersentuh
  const saved = await saveOrgProfileFields({ name, about, vision, mission });
  if (!saved) return { error: "Gagal menyimpan profil. Coba lagi, ya." };
  return { error: null, message: "Profil organisasi berhasil diperbarui." };
}

// ---------------------------------------------------------
// Pengaturan (org_profile: email, telepon, alamat, Instagram)
// ---------------------------------------------------------

export async function getProfileContactForAdmin(): Promise<ProfileContactValues | null> {
  if (!(await getAdminUser())) return null;

  const row = await fetchOrgProfileForAdmin();
  return {
    email: row?.email ?? "",
    phone: row?.phone ?? "",
    address: row?.address || DEFAULT_PROFILE.address || "",
    instagram: row?.instagram ?? "",
  };
}

export async function saveProfileContact(values: ProfileContactValues): Promise<AdminActionResult> {
  if (!(await getAdminUser())) return { error: DENIED };

  const email = values.email.trim();
  const phone = values.phone.trim();
  const address = values.address.trim();
  const instagram = values.instagram.trim();

  // Batas panjang mengikuti tipe kolom di SRS: email 255, telepon 20, instagram 100
  if (email && (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { error: "Format email belum benar. Contoh: uks@pnp.ac.id" };
  }
  if (phone && (phone.length > 20 || !/^[0-9+\-\s()]+$/.test(phone))) {
    return { error: "Nomor telepon hanya boleh angka, maksimal 20 karakter." };
  }
  if (!address) return { error: "Alamat sekretariat wajib diisi." };
  if (instagram.length > 100) return { error: "Instagram maksimal 100 karakter." };

  // Kolom yang dikosongkan disimpan sebagai null
  const saved = await saveOrgProfileFields({
    email: email || null,
    phone: phone || null,
    address,
    instagram: instagram || null,
  });
  if (!saved) return { error: "Gagal menyimpan kontak. Coba lagi, ya." };
  return { error: null, message: "Informasi kontak berhasil diperbarui." };
}

// Info akun Admin Utama yang sedang login (dari Supabase Auth + tabel users)
export async function getAdminAccountInfo(): Promise<{ email: string; fullName: string | null } | null> {
  const admin = await getAdminUser();
  return admin ? { email: admin.email, fullName: admin.full_name } : null;
}
