import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase untuk kode yang berjalan di SERVER
// (Server Component, Server Action, dan Route Handler).
// Sesi login pengguna dibaca dari cookie, jadi server tahu siapa yang sedang login.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // Ambil semua cookie dari request
        getAll() {
          return cookieStore.getAll();
        },
        // Simpan cookie sesi yang diperbarui Supabase
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component tidak boleh menulis cookie.
            // Aman diabaikan, karena sesi nanti diperbarui oleh proxy.ts (Pertemuan 1, tugas login).
          }
        },
      },
    }
  );
}
