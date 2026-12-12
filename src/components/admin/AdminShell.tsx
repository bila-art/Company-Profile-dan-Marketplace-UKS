"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import Icon from "@/components/ui/Icon";

// Menu sidebar CMS. "match" = awal alamat yang membuat menu ini tampil aktif.
const MENU = [
  { href: "/admin", label: "Dashboard", icon: "grid", title: "Dashboard" },
  { href: "/admin/karya", label: "Karya", icon: "brush", title: "Kelola Karya" },
  { href: "/admin/pesanan", label: "Pesanan", icon: "cart", title: "Pesanan" },
  { href: "/admin/rekap", label: "Rekap", icon: "chart", title: "Rekap Dana Usaha" },
  { href: "/admin/event", label: "Event", icon: "calendar", title: "Kelola Event" },
  { href: "/admin/konten", label: "Konten", icon: "edit", title: "Kelola Konten" },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: "settings", title: "Pengaturan" },
];

type AdminShellProps = {
  children: ReactNode;
};

// Kerangka CMS: sidebar kiri, header atas dengan tombol keluar, isi halaman di tengah
export default function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = MENU.find((item) => isActive(item.href));

  return (
    <div className="ac-app cms-app">
      <aside className={`ac-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="ac-sidebar-head">
          <Link href="/admin" className="ac-sidebar-logo" aria-label="Dashboard Admin">
            <img src="/assets/uks-logo-transparent.png" alt="Logo UKS" />
          </Link>
          <button type="button" className="ac-sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Tutup menu">
            <Icon name="close" size={20} />
          </button>
        </div>
        <nav aria-label="Menu admin">
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? "active" : ""}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setMenuOpen(false)} // menu geser (HP) menutup saat pindah halaman
            >
              <Icon name={item.icon} size={19} /> {item.label}
            </Link>
          ))}
        </nav>
        <LogoutButton className="ac-logout">
          <Icon name="logout" size={19} /> Keluar
        </LogoutButton>
      </aside>

      {/* Latar gelap di belakang menu geser (HP) */}
      <button
        type="button"
        className={`ac-drawer-backdrop ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-label="Tutup menu"
        tabIndex={-1}
      />

      <div className="ac-workspace">
        <header className="ac-topbar">
          <div className="ac-title">
            <button type="button" className="ac-menu-button" onClick={() => setMenuOpen(true)} aria-label="Buka menu">
              <Icon name="menu" size={21} />
            </button>
            {/* Judul halaman hanya tampil di HP (di desktop sudah ada di isi halaman) */}
            <h1 className="cms-mobile-title">{current?.title ?? "Admin"}</h1>
          </div>
          <div className="ac-top-actions">
            {/* Klik profil -> buka menu Pengaturan */}
            <Link href="/admin/pengaturan" className="ac-profile-trigger" aria-label="Buka Pengaturan">
              <span aria-hidden="true">AU</span>
              <div>
                <strong>Admin Utama UKS</strong>
                <small>Admin</small>
              </div>
            </Link>
          </div>
        </header>
        <main className="ac-content">{children}</main>
      </div>
    </div>
  );
}
