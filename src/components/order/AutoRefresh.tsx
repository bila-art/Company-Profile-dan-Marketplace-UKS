"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Memuat ulang data halaman tiap beberapa detik.
// Dipakai di halaman hasil saat pembayaran masih menunggu.
export default function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(timer); // berhenti saat halaman ditinggalkan
  }, [router, seconds]);

  return null;
}
