"use client";

import { useRouter } from "next/navigation";
import Icon from "./Icon";

// Tombol "Kembali" ke halaman sebelumnya (router.back()).
// Bila halaman dibuka langsung (tidak ada riwayat), pindah ke fallbackHref.
export default function BackButton({ fallbackHref = "/" }: { fallbackHref?: string }) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  };

  return (
    <button type="button" className="button button-ghost" onClick={goBack}>
      <Icon name="left" size={18} />
      Kembali
    </button>
  );
}
