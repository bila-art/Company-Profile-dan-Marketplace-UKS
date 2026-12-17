import type { ReactNode } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import Icon from "@/components/ui/Icon";
import type { UserProfile } from "@/lib/types/auth";
import AccountMenuItems from "./AccountMenuItems";
import AccountMobileMenu from "./AccountMobileMenu";
import Avatar from "./Avatar";

// Kerangka halaman akun pembeli (punya menu sendiri, tanpa Navbar pengunjung)
export default function AccountShell({ user, children }: { user: UserProfile; children: ReactNode }) {
  const name = user.full_name || user.email;

  return (
    <main className="account-page">
      <AccountMobileMenu name={name} email={user.email} avatarUrl={user.avatar_url} />

      {/* Menu samping (tampil di layar lebar) */}
      <aside>
        <Avatar name={name} url={user.avatar_url} />
        <h3>{name}</h3>
        <span>{user.email}</span>
        <AccountMenuItems />
        <LogoutButton>
          <Icon name="left" />
          Keluar
        </LogoutButton>
      </aside>

      {/* Isi tab yang sedang dibuka */}
      <section>{children}</section>
    </main>
  );
}
