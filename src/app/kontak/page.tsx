import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Hubungi Kami" };

// Halaman sementara, dibangun di pertemuan berikutnya
export default function ContactPage() {
  return <ComingSoon title="Hubungi Kami" meeting="pertemuan berikutnya" />;
}
