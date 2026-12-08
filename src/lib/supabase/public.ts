import { createClient } from "@supabase/supabase-js";

// Client Supabase untuk membaca data PUBLIK (profil organisasi, kegiatan, katalog).
// Tidak membaca cookie login, sehingga hasil query aman untuk di-cache oleh Next.js.
// Data yang boleh dibaca diatur oleh Row Level Security (RLS) di Supabase.
export function createSupabasePublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } }
  );
}
