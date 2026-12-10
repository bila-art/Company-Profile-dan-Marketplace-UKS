import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// proxy.ts (dulu bernama middleware) berjalan SEBELUM halaman dibuka.
// Tugasnya: (1) memperbarui cookie sesi Supabase,
//           (2) menolak pengunjung yang belum login dari halaman akun & admin.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // Dipanggil bila token diperbarui: simpan ke request dan response
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
          // Header anti-cache supaya sesi seseorang tidak tersimpan di CDN
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    }
  );

  // Verifikasi token (sekaligus memperbaruinya bila hampir kedaluwarsa)
  const { data } = await supabase.auth.getClaims();

  const path = request.nextUrl.pathname;
  const isAdminPage = path.startsWith("/admin") && path !== "/admin/login";
  if (isAdminPage && !data) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  const isAccountPage = path === "/akun" || path.startsWith("/akun/");
  if (isAccountPage && !data) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // Pengecekan role ADMIN dilakukan di halaman admin (lihat app/admin/page.tsx)

  return response;
}

export const config = {
  // Lewati file statis dan gambar
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)"],
};
