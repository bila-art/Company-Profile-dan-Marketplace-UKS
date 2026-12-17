import Link from "next/link";
import type { ReactNode } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import type { UserProfile } from "@/lib/types/auth";
import AccountMenuItems from "./AccountMenuItems";
import AccountMobileMenu from "./AccountMobileMenu";
import Avatar from "./Avatar";

// Kerangka halaman akun pembeli (punya menu sendiri, tanpa Navbar pengunjung)
export default function AccountShell({ user, children }: { user: UserProfile; children: ReactNode }) {
  const name = user.full_name || user.email;

  return (
    <>
      <main className="account-page">
        <AccountMobileMenu name={name} email={user.email} avatarUrl={user.avatar_url} />

        {/* Menu samping (tampil di layar lebar) */}
        <aside>
          <Avatar name={name} url={user.avatar_url} />
          <h3>{name}</h3>
          <span>{user.email}</span>
          <AccountMenuItems />
          {/* Tombol Keluar menempel di bagian paling bawah menu, rata kiri (sama seperti menu admin) */}
          <LogoutButton className="account-logout">
            <Icon name="logout" size={19} />
            Keluar
          </LogoutButton>
        </aside>

        {/* Navbar atas hanya di kolom kanan (seperti header admin): logo UKS di tengah, klik -> Beranda.
            Hanya tampil di layar lebar; di HP sudah ada navbar sendiri di AccountMobileMenu */}
        <header className="account-topbar">
          <Link href="/" className="account-topbar-logo" aria-label="Ke Beranda UKS">
            <Logo />
          </Link>
        </header>

        {/* Isi tab yang sedang dibuka */}
        <section>{children}</section>
      </main>
    </>
  );
}
