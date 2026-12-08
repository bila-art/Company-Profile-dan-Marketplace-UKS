import { createBrowserClient } from "@supabase/ssr";

// Client Supabase untuk komponen yang berjalan di BROWSER ("use client").
// Contoh pemakaian: tombol "Masuk dengan Google", form login Admin.
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
