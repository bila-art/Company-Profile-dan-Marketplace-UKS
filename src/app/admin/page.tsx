import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logoutAction } from "@/app/auth/actions";
import { getCurrentUser } from "@/services/AuthService";

export const metadata: Metadata = { title: "Dashboard Admin" };

// Isi dashboard hanya dikirim bila role pengguna ADMIN
async function AdminContent() {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") redirect("/admin/login");

  return (
    <>
      <p style={{ margin: "12px 0 28px" }}>
        Halo, {user.full_name || user.email}. Kelola karya akan hadir di Pertemuan 5.
      </p>
      <form action={logoutAction}>
        <button type="submit" className="button button-outline">
          Keluar
        </button>
      </form>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className="section-pad" style={{ minHeight: "100vh", textAlign: "center" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>Dashboard Admin</h1>
      <Suspense fallback={<p>Memeriksa akses...</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}
