"use client";

import Script from "next/script";

// Bentuk minimal object window.snap dari snap.js milik Midtrans
type SnapCallbacks = {
  onSuccess: () => void;
  onPending: () => void;
  onError: () => void;
  onClose: () => void;
};
declare global {
  interface Window {
    snap?: { pay: (token: string, callbacks: SnapCallbacks) => void };
  }
}

// Alamat snap.js versi Sandbox. Saat Production, ganti ke https://app.midtrans.com/snap/snap.js
const SNAP_SCRIPT_URL = "https://app.sandbox.midtrans.com/snap/snap.js";

// Memuat snap.js. Pasang di halaman yang membuka popup pembayaran
export function SnapScript() {
  return (
    <Script
      src={SNAP_SCRIPT_URL}
      data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
      strategy="afterInteractive"
    />
  );
}

// Apa yang terjadi setelah popup dipakai
type SnapHandlers = {
  onPaid: () => void; // pembayaran langsung berhasil (kartu, e-wallet)
  onUnfinished: () => void; // popup ditutup / gagal sebelum lunas (termasuk nomor VA sudah dibuat)
};

// Minta Snap token ke server, lalu buka popup Midtrans.
// Mengembalikan pesan error bila popup tidak bisa dibuka, atau null bila berhasil dibuka.
export async function openSnapPayment(
  orderCode: string,
  method: string | undefined,
  handlers: SnapHandlers
): Promise<string | null> {
  // 1) Minta token. Server memastikan pesanan ini milik pembeli yang login
  const response = await fetch("/api/payments/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderCode, method }),
  }).catch(() => null);
  const result = response ? await response.json().catch(() => null) : null;

  if (!result?.token) return result?.error ?? "Gagal membuka pembayaran. Coba lagi, ya.";
  if (!window.snap) return "Pembayaran masih dimuat. Coba klik sekali lagi, ya.";

  // 2) Buka popup. Apa pun hasilnya, status resmi tetap dari webhook di server
  window.snap.pay(result.token, {
    onSuccess: handlers.onPaid,
    onPending: () => {}, // nomor VA / kode bayar sedang tampil: biarkan popup terbuka supaya bisa disalin
    onError: handlers.onUnfinished,
    onClose: handlers.onUnfinished,
  });
  return null;
}
