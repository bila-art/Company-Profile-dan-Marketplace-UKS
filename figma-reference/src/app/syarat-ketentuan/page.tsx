import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

// Halaman sementara, dibangun di pertemuan berikutnya
export default function TermsPage() {
  return <ComingSoon title="Syarat & Ketentuan" meeting="pertemuan berikutnya" />;
}
