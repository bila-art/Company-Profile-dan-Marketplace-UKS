import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardView from "@/components/admin/DashboardView";
import { getDashboardSummary } from "@/services/AdminArtworkService";
import { requireAdminPage } from "@/services/AuthService";

export const metadata: Metadata = { title: "Dashboard Admin" };

async function DashboardContent() {
  await requireAdminPage(); // halaman ini juga menjaga dirinya sendiri
  const summary = await getDashboardSummary();
  if (!summary) return <p>Data dashboard belum bisa dimuat.</p>;
  return <DashboardView summary={summary} />;
}

export default function AdminDashboardPage() {
  return (
    <>
      <div className="ac-page-head">
        <div>
          <h2>
            Selamat datang, <em>Admin Utama UKS.</em>
          </h2>
          <p>Pantau penjualan, pesanan, dan Dana Usaha dalam satu tempat.</p>
        </div>
      </div>
      <Suspense fallback={<p>Memuat ringkasan...</p>}>
        <DashboardContent />
      </Suspense>
    </>
  );
}
