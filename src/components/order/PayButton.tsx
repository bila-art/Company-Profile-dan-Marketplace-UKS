"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SnapScript, openSnapPayment } from "./snapPay";

// Tombol "Bayar Sekarang" untuk pesanan yang belum dibayar:
// minta Snap token ke server, lalu buka popup pembayaran Midtrans
export default function PayButton({ orderCode }: { orderCode: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pay = async () => {
    setLoading(true);
    setError("");

    const message = await openSnapPayment(orderCode, undefined, {
      onPaid: () => router.push(`/akun/pesanan/hasil?kode=${orderCode}`), // halaman terima kasih
      onUnfinished: () => router.push(`/akun/pesanan/${orderCode}`), // belum lunas: lihat detail pesanan
    });

    setLoading(false);
    if (message) {
      setError(message);
      router.refresh(); // pesanan mungkin sudah dibatalkan, muat ulang statusnya
    }
  };

  return (
    <>
      <SnapScript />
      <Button onClick={pay} disabled={loading} icon="arrow">
        {loading ? "Membuka pembayaran..." : "Bayar Sekarang"}
      </Button>
      {error && (
        <p role="alert" style={{ color: "#d95656", fontSize: 13, marginTop: 8 }}>
          {error}
        </p>
      )}
    </>
  );
}
