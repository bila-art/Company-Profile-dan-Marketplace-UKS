import type { Metadata } from "next";
import ComingSoon from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Login" };

// Halaman sementara, dibangun di tahap login Google (Pertemuan 1)
export default function LoginPage() {
  return <ComingSoon title="Login" meeting="tahap login Google (Pertemuan 1)" />;
}
