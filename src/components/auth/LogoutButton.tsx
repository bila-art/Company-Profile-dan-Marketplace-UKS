"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { logoutAction } from "@/app/auth/actions";

type LogoutButtonProps = {
  children: ReactNode;
  className?: string;
};

// Tombol Keluar dengan konfirmasi. Logout baru terjadi setelah klik "Ya, keluar".
export default function LogoutButton({ children, className }: LogoutButtonProps) {
  const [open, setOpen] = useState(false);

  // Tutup pop-up bila halaman ditinggalkan (Next.js menyimpan state halaman lama)
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>

      {/* createPortal menaruh pop-up langsung di <body>, jadi tidak terpengaruh CSS menu */}
      {open &&
        createPortal(
          <div className="logout-overlay" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
            <div className="logout-box" role="dialog" aria-modal="true" aria-labelledby="logout-title">
              <h3 id="logout-title">Yakin ingin keluar?</h3>
              <p>Kamu harus login lagi untuk membuka akunmu.</p>
              <div className="logout-actions">
                <button type="button" className="button button-outline" onClick={() => setOpen(false)} autoFocus>
                  Batal
                </button>
                {/* Server Action: hapus sesi, lalu kembali ke Beranda */}
                <form action={logoutAction}>
                  <button type="submit" className="button button-primary">
                    Ya, keluar
                  </button>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
