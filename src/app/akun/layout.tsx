import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import AccountShell from "@/components/account/AccountShell";
import { getCurrentUser } from "@/services/AuthService";

// Cek sesi di server: belum login -> /login, admin -> dashboard admin
async function AccountGate({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");

  return <AccountShell user={user}>{children}</AccountShell>;
}

// Layout ini membungkus semua halaman di bawah /akun
export default function AccountLayout({ children }: LayoutProps<"/akun">) {
  return (
    <Suspense
      fallback={
        <main className="section-pad" style={{ minHeight: "60vh", textAlign: "center" }}>
          Memuat akunmu...
        </main>
      }
    >
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}
