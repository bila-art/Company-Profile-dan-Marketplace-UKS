import { NextResponse, type NextRequest } from "next/server";
import { finishGoogleLogin, takeLoginDestination } from "@/services/AuthService";

// Google/Supabase mengarahkan pengguna ke sini dengan parameter ?code=...
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const success = code ? await finishGoogleLogin(code) : false;

  // Berhasil -> halaman yang tadi dituju (checkout) atau halaman akun.
  // Gagal/dibatalkan -> kembali ke halaman login
  const target = success ? await takeLoginDestination() : "/login?error=1";
  return NextResponse.redirect(new URL(target, request.url));
}
