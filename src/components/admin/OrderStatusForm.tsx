"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/app/admin/(cms)/pesanan/actions";
import { NEXT_ACTION_LABEL, NEXT_STATUS, ORDER_STATUS } from "@/lib/utils/orderStatus";

// Form ubah status di halaman detail. Hanya menampilkan SATU langkah berikutnya,
// jadi Admin tidak bisa melompati urutan (server juga memeriksa ulang).
export default function OrderStatusForm({ orderCode, status }: { orderCode: string; status: string }) {
  const router = useRouter();
  const [tracking, setTracking] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false); // true = menunggu klik "Ya, ubah"
  const [pending, startTransition] = useTransition();

  const next = NEXT_STATUS[status];
  if (!next) {
    return <p className="cms-note">Tidak ada langkah berikutnya untuk status ini.</p>;
  }

  const needsTracking = next === "SHIPPED"; // diserahkan ke kurir -> wajib nomor resi

  // Klik pertama: validasi lalu minta konfirmasi (di halaman, bukan dialog browser)
  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (needsTracking && !tracking.trim()) {
      setError("Isi nomor resi dulu sebelum menyerahkan pesanan ke kurir.");
      return;
    }
    setConfirming(true);
  }

  // Klik kedua: kirim ke server
  function handleConfirm() {
    startTransition(async () => {
      const result = await updateOrderStatusAction(orderCode, next!, needsTracking ? tracking : undefined);
      setConfirming(false);
      if (result.error) setError(result.error);
      else router.refresh(); // muat ulang data halaman dengan status terbaru
    });
  }

  return (
    <form className="cms-status-form" onSubmit={handleSubmit}>
      {needsTracking && (
        <label className="ac-field">
          <span>Nomor Resi</span>
          <input
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder="Contoh: JNE1234567890"
            maxLength={40}
            disabled={pending || confirming}
          />
        </label>
      )}
      {confirming ? (
        <div className="cms-confirm">
          <p>
            Ubah status menjadi <strong>{ORDER_STATUS[next].label}</strong>? Status tidak bisa dikembalikan.
          </p>
          <div className="cms-rekap-actions">
            <button type="button" className={`ac-button cms-manage-btn act-${status.toLowerCase()}`} onClick={handleConfirm} disabled={pending}>
              {pending ? "Menyimpan..." : "Ya, ubah"}
            </button>
            <button type="button" className="ac-button" onClick={() => setConfirming(false)} disabled={pending}>
              Batal
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className={`ac-button cms-manage-btn act-${status.toLowerCase()}`}>
          {NEXT_ACTION_LABEL[status]}
        </button>
      )}
      {error && <p className="cms-archive-error">{error}</p>}
    </form>
  );
}
