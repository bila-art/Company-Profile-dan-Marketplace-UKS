"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";

// Isi menu akun. Dipakai di menu samping (laptop) dan menu geser (HP).
// onNavigate dipakai menu HP untuk menutup dirinya setelah tab dipilih.
export default function AccountMenuItems({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  // Tab yang alamatnya sama dengan URL sekarang diberi gaya "active"
  const activeClass = (href: string) => (pathname === href ? "active" : "");

  return (
    <>
      <Link
        href="/akun/koleksi"
        // startsWith: tab tetap aktif saat membuka detail karya
        className={pathname.startsWith("/akun/koleksi") ? "active" : ""}
        onClick={onNavigate}
      >
        <Icon name="grid" />
        Koleksi
      </Link>
      <Link href="/akun/keranjang" className={activeClass("/akun/keranjang")} onClick={onNavigate}>
        <Icon name="cart" />
        Keranjang
      </Link>
      <Link
        href="/akun/pesanan"
        className={pathname.startsWith("/akun/pesanan") ? "active" : ""}
        onClick={onNavigate}
      >
        <Icon name="truck" />
        Pesanan Saya
      </Link>
      <Link href="/akun" className={activeClass("/akun")} onClick={onNavigate}>
        <Icon name="user" />
        Profil Saya
      </Link>
    </>
  );
}
