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
      <Link href="/akun/koleksi" className={activeClass("/akun/koleksi")} onClick={onNavigate}>
        <Icon name="grid" />
        Koleksi
      </Link>
      {/* Menu berikut belum dibuat, jadi tombolnya dinonaktifkan */}
      <button type="button" disabled>
        <Icon name="lock" />
        Keranjang (segera hadir)
      </button>
      <button type="button" disabled>
        <Icon name="truck" />
        Pesanan (segera hadir)
      </button>
      <Link href="/akun" className={activeClass("/akun")} onClick={onNavigate}>
        <Icon name="user" />
        Profil Saya
      </Link>
    </>
  );
}
