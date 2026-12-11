"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { NAV_LINKS } from "./navLinks";

// Navbar memakai "use client" karena ada state (menu mobile buka/tutup)
// dan usePathname() untuk menandai menu yang sedang aktif.
export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Menu aktif bila URL sama, atau URL diawali menu tsb (contoh /koleksi/12 -> Koleksi)
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header className="navbar">
        <button
          className="icon-button mobile-only"
          aria-label="Buka menu"
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" size={24} />
        </button>

        <Link href="/" className="brand-button mobile-logo-center">
          <Logo />
        </Link>

        <nav className="desktop-nav">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={isActive(link.href) ? "active" : ""}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <ButtonLink href="/login">
            <span className="desktop-only">Login</span>
          </ButtonLink>
          <Link href="/login" className="buy-pill mobile-login-pill mobile-only">
            Login
          </Link>
        </div>
      </header>

      {/* Menu layar penuh untuk HP */}
      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <div className="mobile-menu-top">
          <Logo />
          <button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Tutup menu">
            <Icon name="close" size={26} />
          </button>
        </div>
        <p className="eyebrow">NAVIGASI UKS</p>
        {NAV_LINKS.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            className={isActive(link.href) ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            <span>0{index + 1}</span>
            {link.label}
          </Link>
        ))}
      </div>
    </>
  );
}
