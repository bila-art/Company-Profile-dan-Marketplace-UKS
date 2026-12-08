import type { Metadata } from "next";
import Link from "next/link";
import AdminLoginForm from "@/components/auth/AdminLoginForm";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Login Admin" };

// Halaman login Admin (email + kata sandi)
export default function AdminLoginPage() {
  return (
    <main className="ac-login">
      <section className="ac-login-art">
        <img src="/assets/painting-blue-flowers.jpg" alt="Karya UKS" />
        <div className="ac-login-overlay">
          <Logo light transparent />
          <blockquote>“Dengan seni, berpikir akademis, bertindak profesional”</blockquote>
          <p>UKM Seni · Politeknik Negeri Padang</p>
        </div>
      </section>

      <section className="ac-login-side">
        <Link className="ac-login-home" href="/">
          <Icon name="left" size={17} /> Kembali ke Website
        </Link>
        <div className="ac-login-card">
          <h1>
            Login <em>Admin</em>
          </h1>
          <p>Masuk untuk mengelola galeri UKS.</p>
          <AdminLoginForm />
        </div>
      </section>
    </main>
  );
}
