import { createClient } from "@supabase/supabase-js";

// Client Supabase dengan KUNCI RAHASIA: melewati RLS.
// Hanya boleh dipakai di server, jangan pernah diimpor komponen "use client".
export function createSupabaseAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false }, // server tidak menyimpan sesi login
  });
}

// false bila kunci di .env.local masih kosong atau masih teks contoh
export function hasSecretKey(): boolean {
  const key = process.env.SUPABASE_SECRET_KEY ?? "";
  return key.startsWith("sb_secret_") || key.startsWith("eyJ");
}
