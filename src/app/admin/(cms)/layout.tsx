import { Suspense, type ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/services/AuthService";

// Penjagaan: bukan Admin -> dikembalikan ke /admin/login
async function AdminGate({ children }: { children: ReactNode }) {
  await requireAdminPage();
  return <AdminShell>{children}</AdminShell>;
}

// Layout ini membungkus semua halaman CMS (/admin, /admin/karya, dst.), tetapi tidak /admin/login
export default function CmsLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main className="section-pad" style={{ minHeight: "60vh", textAlign: "center" }}>Memeriksa akses...</main>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
