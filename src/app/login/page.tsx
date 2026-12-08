import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { googleLoginAction } from "@/app/auth/actions";
import GoogleLoginButton from "@/components/auth/GoogleLoginButton";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Login" };

// Pesan error muncul bila URL berisi ?error=1
async function LoginError({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (!error) return null;
  return <p role="alert">Login belum berhasil. Coba lagi, ya.</p>;
}

// Halaman login pembeli (khusus akun Google)
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="auth-page">
      <div className="auth-image">
        <img src="/assets/painting-blue-flowers.jpg" alt="Lukisan bunga biru" />
        <div>
          <Logo light transparent />
          <blockquote>“Karya mahasiswa, hadir untuk dinikmati dan dimiliki.”</blockquote>
          <span>UKM Seni Politeknik Negeri Padang</span>
        </div>
      </div>

      <section className="auth-side">
        <Link className="back-link" href="/">
          <Icon name="left" /> Kembali ke beranda
        </Link>
        <div className="auth-form">
          <span className="eyebrow">SELAMAT DATANG DI UKS</span>
          <h1>
            Selamat datang di <em>UKS</em>
          </h1>
          <p>Masuk dulu, lalu temukan karya yang paling kamu suka.</p>

          {/* searchParams baru diketahui saat request, jadi dibungkus Suspense */}
          <Suspense>
            <LoginError searchParams={searchParams} />
          </Suspense>

          <form action={googleLoginAction}>
            <GoogleLoginButton />
          </form>
          <p className="auth-switch">
            <Link href="/admin/login">Masuk sebagai admin</Link>
          </p>
        </div>
        <p className="auth-terms">
          Dengan masuk, kamu menyetujui <Link href="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>{" "}
          UKS.
        </p>
      </section>
    </main>
  );
}
