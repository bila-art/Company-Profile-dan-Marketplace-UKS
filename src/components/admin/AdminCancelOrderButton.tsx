"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelOrderAdminAction } from "@/app/admin/(cms)/pesanan/actions";

// Tombol "Batalkan Pesanan" untuk Admin. Konfirmasi tampil di halaman (bukan dialog browser).
export default function AdminCancelOrderButton({ orderCode }: { orderCode: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await cancelOrderAdminAction(orderCode);
      setConfirming(false);
      if (result.error) setError(result.error);
      else router.refresh(); // status "Dibatalkan" langsung tampil
    });
  }

  if (!confirming) {
    return (
      <>
        <button type="button" className="ac-button cms-manage-btn act-cancel" onClick={() => setConfirming(true)}>
          Batalkan Pesanan
        </button>
        {error && <p className="cms-archive-error">{error}</p>}
      </>
    );
  }

  return (
    <div className="cms-confirm">
      <p>
        Batalkan pesanan ini? Pembeli akan melihat status Dibatalkan. Karya tetap berstatus Terjual (aktifkan lagi lewat
        Arsip Karya bila ingin dijual ulang) dan pengembalian dana dilakukan manual lewat dashboard Midtrans.
      </p>
      <div className="cms-rekap-actions">
        <button type="button" className="ac-button cms-manage-btn act-cancel solid" onClick={handleCancel} disabled={pending}>
          {pending ? "Membatalkan..." : "Ya, batalkan"}
        </button>
        <button type="button" className="ac-button" onClick={() => setConfirming(false)} disabled={pending}>
          Tidak
        </button>
      </div>
      {error && <p className="cms-archive-error">{error}</p>}
    </div>
  );
}
