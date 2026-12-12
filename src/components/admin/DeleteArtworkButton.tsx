"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { deleteArtworkAction } from "@/app/admin/(cms)/karya/actions";
import Icon from "@/components/ui/Icon";

type DeleteArtworkButtonProps = {
  id: string;
  title: string;
  hasOrders: boolean; // sudah pernah dipesan -> hanya diarsipkan, bukan dihapus
  className?: string; // gaya tombol, bawaan: ikon kecil di tabel
};

// Tombol hapus di tabel karya, dengan pop-up konfirmasi
export default function DeleteArtworkButton({ id, title, hasOrders, className = "danger" }: DeleteArtworkButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setError(null);
    if (message) router.refresh(); // muat ulang tabel setelah berhasil
    setMessage(null);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await deleteArtworkAction(id);
      if (result.error) setError(result.error);
      else setMessage(result.message ?? "Selesai.");
    });
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={`Hapus ${title}`} title="Hapus">
        <Icon name="trash" size={16} />
      </button>

      {open &&
        createPortal(
          <div className="ac-modal-wrap" onKeyDown={(e) => e.key === "Escape" && close()}>
            <button type="button" className="ac-modal-backdrop" onClick={close} aria-label="Tutup" tabIndex={-1} />
            <div className="ac-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
              <span className="danger">
                <Icon name="trash" size={24} />
              </span>
              {message ? (
                <>
                  <h3 id="delete-title">Beres!</h3>
                  <p>{message}</p>
                  <div style={{ gridTemplateColumns: "1fr" }}>
                    <button type="button" className="ac-button primary" onClick={close} autoFocus>
                      Oke
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 id="delete-title">{hasOrders ? "Arsipkan karya ini?" : "Hapus karya ini?"}</h3>
                  <p>
                    <strong>{title}</strong>
                    <br />
                    {hasOrders
                      ? "Karya ini sudah pernah dipesan, jadi tidak dihapus permanen. Statusnya diubah menjadi Terjual supaya riwayat pesanan tetap utuh."
                      : "Karya dan semua fotonya akan dihapus permanen dan tidak bisa dikembalikan."}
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
                      {pending ? "Memproses..." : hasOrders ? "Ya, arsipkan" : "Ya, hapus"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
