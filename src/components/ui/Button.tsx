import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "./Icon";

type Variant = "primary" | "outline" | "dark" | "ghost";

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  icon?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

// Tombol biasa (untuk aksi di halaman, contoh: menutup modal)
export function Button({ children, variant = "primary", icon, onClick, type = "button", disabled }: ButtonProps) {
  return (
    <button type={type} className={`button button-${variant}`} onClick={onClick} disabled={disabled}>
      {children}
      {icon && <Icon name={icon} size={18} />}
    </button>
  );
}

type ButtonLinkProps = {
  children: ReactNode;
  href: string;
  variant?: Variant;
  icon?: string;
  external?: boolean; // true = buka di tab baru (contoh: WhatsApp, Instagram)
};

// Tombol yang berfungsi sebagai link pindah halaman.
// Tampilannya sama dengan <Button>, tetapi memakai <Link> dari Next.js.
export function ButtonLink({ children, href, variant = "primary", icon, external = false }: ButtonLinkProps) {
  const className = `button button-${variant}`;
  const content = (
    <>
      {children}
      {icon && <Icon name={icon} size={18} />}
    </>
  );

  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
