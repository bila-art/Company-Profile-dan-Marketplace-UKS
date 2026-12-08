import { NextResponse, type NextRequest } from "next/server";
import { finishGoogleLogin } from "@/services/AuthService";

// Google/Supabase mengarahkan pengguna ke sini dengan parameter ?code=...
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const success = code ? await finishGoogleLogin(code) : false;

  // Berhasil -> Beranda. Gagal/dibatalkan -> kembali ke halaman login
  return NextResponse.redirect(new URL(success ? "/" : "/login?error=1", request.url));
}
