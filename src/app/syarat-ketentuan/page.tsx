import type { Metadata } from "next";
import SyaratKetentuanContent from "@/components/legal/SyaratKetentuanContent";
import BackButton from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

// Halaman Syarat & Ketentuan untuk semua pengunjung (tanpa login).
// Tautan dari Beranda, Footer, dan halaman login mengarah ke sini.
export default function TermsPage() {
  return (
    <main className="terms-page">
      <div style={{ padding: "24px max(5vw, 32px) 0" }}>
        <BackButton fallbackHref="/" />
      </div>
      <SyaratKetentuanContent />
    </main>
  );
}
