"use client";

import Link from "next/link";
import { useState } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import AccountMenuItems from "./AccountMenuItems";
import Avatar from "./Avatar";

type AccountMobileMenuProps = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

// Navbar khusus halaman akun di HP, beserta menu geser dari kiri.
// "use client" karena menyimpan state menu buka/tutup.
export default function AccountMobileMenu({ name, email, avatarUrl }: AccountMobileMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="account-navbar mobile-only">
        <button className="account-menu-trigger" onClick={() => setOpen(true)} aria-label="Buka menu akun">
          <Icon name="menu" size={24} />
        </button>
        <Link href="/" className="account-navbar-logo">
          <Logo />
        </Link>
        <span className="account-navbar-spacer" />
      </div>

      <div className={`account-mobile-menu ${open ? "open" : ""}`}>
        <button className="account-menu-backdrop" onClick={() => setOpen(false)} aria-label="Tutup menu akun" />
        <div className="account-menu-panel">
          <div className="account-menu-head">
            <Avatar name={name} url={avatarUrl} />
            <button onClick={() => setOpen(false)} aria-label="Tutup menu akun">
              <Icon name="close" size={24} />
            </button>
          </div>
          <h3>{name}</h3>
          <span>{email}</span>
          <nav>
            <AccountMenuItems onNavigate={() => setOpen(false)} />
          </nav>
          <LogoutButton className="account-mobile-signout">
            <Icon name="left" /> Keluar
          </LogoutButton>
        </div>
      </div>
    </>
  );
}
