"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { deleteActivityAction } from "@/app/admin/(cms)/event/actions";
import Icon from "@/components/ui/Icon";

// Tombol hapus kegiatan, dengan pop-up konfirmasi
export default function DeleteActivityButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setError(null);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await deleteActivityAction(id);
      if (result.error) {
        setError(result.error);
        return;
      }
      close();
      router.refresh(); // muat ulang daftar setelah berhasil
    });
  }

  return (
    <>
      <button type="button" className="ac-artwork-delete" onClick={() => setOpen(true)} aria-label={`Hapus ${title}`} title="Hapus">
        <Icon name="trash" size={16} />
      </button>

      {open &&
        createPortal(
          <div className="ac-modal-wrap cms-event-modal" onKeyDown={(e) => e.key === "Escape" && close()}>
            <button type="button" className="ac-modal-backdrop" onClick={close} aria-label="Tutup" tabIndex={-1} />
            <div className="ac-modal" role="dialog" aria-modal="true" aria-labelledby="delete-activity-title">
              <span className="danger">
                <Icon name="trash" size={24} />
              </span>
              <h3 id="delete-activity-title">Hapus kegiatan ini?</h3>
              <p>
                <strong>{title}</strong>
                <br />
                Kegiatan dan posternya akan dihapus permanen, lalu hilang dari Beranda dan Galeri Kegiatan.
              </p>
              {error && (
                <p role="alert" style={{ color: "#b4383d", marginTop: 10 }}>
                  {error}
                </p>
              )}
              <div>
                <button type="button" className="ac-button outline" onClick={close} autoFocus disabled={pending}>
                  Batal
                </button>
                <button type="button" className="ac-button danger" onClick={confirm} disabled={pending}>
                  {pending ? "Menghapus..." : "Ya, hapus"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
