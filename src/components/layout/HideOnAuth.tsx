"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Sesuai desain Figma: halaman login dan admin tampil tanpa Navbar & Footer
export default function HideOnAuth({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hidden = pathname === "/login" || pathname.startsWith("/admin");
  return hidden ? null : children;
}
