import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Activity, OrgProfile } from "@/lib/types/content";

// =========================================================
// SupabaseGateway: satu-satunya tempat query ke database.
// Service memanggil fungsi di sini, bukan langsung ke Supabase.
// Kalau query gagal, error dicatat di terminal dan fungsi
// mengembalikan nilai kosong supaya halaman tetap tampil.
// =========================================================

// Ambil 1 baris profil organisasi dari tabel org_profile
export async function fetchOrgProfile(): Promise<OrgProfile | null> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.from("org_profile").select("*").limit(1).maybeSingle();

    if (error) {
      console.error("Gagal mengambil org_profile:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (org_profile):", err);
    return null;
  }
}

// Ambil semua kegiatan dari tabel activities, diurutkan dari tanggal terbaru
export async function fetchActivities(): Promise<Activity[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("activities")
      .select("id, title, description, image_url, activity_date")
      .order("activity_date", { ascending: false });

    if (error) {
      console.error("Gagal mengambil activities:", error.message);
      return [];
    }
    return data ?? [];
  } catch (err) {
    console.error("Koneksi ke Supabase gagal (activities):", err);
    return [];
  }
}
