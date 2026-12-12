import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileContactForm from "@/components/admin/ProfileContactForm";
import { requireAdminPage } from "@/services/AuthService";
import { getAdminAccountInfo, getProfileContactForAdmin } from "@/services/ContentService";

export const metadata: Metadata = { title: "Pengaturan" };

async function SettingsContent() {
  await requireAdminPage();
  const [contact, account] = await Promise.all([getProfileContactForAdmin(), getAdminAccountInfo()]);
  if (!contact) return null;

  return (
    <div className="cms-settings">
      <ProfileContactForm initial={contact} />

      {/* Info akun Admin Utama yang sedang login (hanya dibaca, tidak bisa diubah di sini) */}
      <section className="ac-form-card cms-account">
        <h3>Akun Admin Utama</h3>
        <dl>
          <div>
            <dt>Nama</dt>
            <dd>{account?.fullName || "Admin Utama UKS"}</dd>
          </div>
          <div>
            <dt>Email Login</dt>
            <dd>{account?.email}</dd>
          </div>
          <div>
            <dt>Peran</dt>
            <dd>Admin Utama</dd>
          </div>
        </dl>
        <p className="cms-hint">Akun ini tunggal dan dikelola lewat Supabase Auth. Kata sandi diganti dari dashboard Supabase.</p>
      </section>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            <em>Pengaturan</em>
          </h2>
          <p>Kontak resmi UKS. Perubahan langsung tampil di Footer dan halaman Tentang Kami.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat pengaturan...</p>}>
        <SettingsContent />
      </Suspense>
    </>
  );
}
