import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ProfileView from "@/components/account/ProfileView";
import { getCurrentUser } from "@/services/AuthService";

export const metadata: Metadata = { title: "Akun Saya" };

async function ProfileContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <ProfileView user={user} />;
}

// Tab Profil Saya
export default function ProfilePage() {
  return (
    <Suspense fallback={<p>Memuat profilmu...</p>}>
      <ProfileContent />
    </Suspense>
  );
}
