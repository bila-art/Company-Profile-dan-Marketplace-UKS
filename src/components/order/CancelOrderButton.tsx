"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelOrderAction } from "@/app/akun/pesanan/actions";

// Tombol "Batalkan Pesanan" dengan konfirmasi dua langkah, supaya tidak terpencet tidak sengaja
export default function CancelOrderButton({ orderCode }: { orderCode: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [loading, startLoading] = useTransition();

  const cancel = () => {
    setError("");
    startLoading(async () => {
      const message = await cancelOrderAction(orderCode);
      if (message) {
        setError(message);
        setConfirming(false);
        return;
      }
      router.refresh(); // detail pesanan tampil dengan status Dibatalkan
    });
  };

  const dangerStyle = { color: "#a8393e", borderColor: "#e3a6a9" };

  return (
    <>
      {confirming ? (
        <>
          <button type="button" className="button button-outline" style={dangerStyle} onClick={cancel} disabled={loading}>
            {loading ? "Membatalkan..." : "Ya, batalkan"}
          </button>
          <button type="button" className="button button-ghost" onClick={() => setConfirming(false)} disabled={loading}>
            Tidak jadi
          </button>
        </>
      ) : (
        <button type="button" className="button button-outline" style={dangerStyle} onClick={() => setConfirming(true)}>
          Batalkan Pesanan
        </button>
      )}
      {error && (
        <p role="alert" style={{ color: "#d95656", fontSize: 13, width: "100%", textAlign: "right" }}>
          {error}
        </p>
      )}
    </>
  );
}
