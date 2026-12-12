import type { Metadata } from "next";
import SyaratKetentuanContent from "@/components/legal/SyaratKetentuanContent";
import BackButton from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

// Syarat & Ketentuan di dalam akun pembeli, jadi pembeli tidak keluar dari tampilan akunnya.
// Penjagaan login dan peran ada di app/akun/layout.tsx (admin diarahkan ke /admin).
export default function AccountTermsPage() {
  return (
    <div className="terms-page">
      <div style={{ padding: "8px 0 0" }}>
        <BackButton fallbackHref="/akun/koleksi" />
      </div>
      <SyaratKetentuanContent />
    </div>
  );
}
