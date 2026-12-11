import { cacheLife } from "next/cache";
import { fetchActivities, fetchOrgProfile } from "@/gateways/SupabaseGateway";
import type { Activity, ActivityCardData, OrgProfile } from "@/lib/types/content";

// =========================================================
// ContentService: logika bisnis konten Company Profile
// (Beranda, Tentang Kami, Galeri Kegiatan).
//
// "use cache" + cacheLife("minutes") artinya hasil query disimpan
// sementara (beberapa menit), jadi Supabase tidak di-query setiap
// kali ada pengunjung. Perubahan data dari Admin akan muncul
// setelah cache kedaluwarsa.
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

// Olah 1 baris activities menjadi data kartu (tanggal, bulan, status)
function toActivityCard(activity: Activity, todayText: string): ActivityCardData {
  const date = new Date(activity.activity_date);
  const dateText = toJakartaDateString(date);
  const options = { timeZone: "Asia/Jakarta" } as const;

  // Hitung selisih hari antara tanggal kegiatan dan hari ini
  const diffDays = Math.round(
    (new Date(dateText).getTime() - new Date(todayText).getTime()) / (1000 * 60 * 60 * 24)
  );

  // Aturan status: sudah lewat = "Selesai", 0-7 hari lagi = "Segera", selebihnya "Akan datang"
  const period = diffDays < 0 ? "past" : "upcoming";
  let statusLabel: ActivityCardData["statusLabel"] = "Akan datang";
  if (diffDays < 0) statusLabel = "Selesai";
  else if (diffDays <= 7) statusLabel = "Segera";

  return {
    ...activity,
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
