"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { archiveArtworkAction } from "@/app/admin/(cms)/karya/actions";

type ArchiveArtworkButtonProps = {
  id: string;
  archived: boolean; // true = karya sedang diarsipkan, tombol berfungsi mengaktifkan kembali
};

// Tombol "Arsipkan" / "Aktifkan" pada kartu karya
export default function ArchiveArtworkButton({ id, archived }: ArchiveArtworkButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await archiveArtworkAction(id, !archived);
      if (result.error) setError(result.error);
      else router.refresh(); // karya pindah tab, muat ulang daftar
    });
  }

  return (
    <>
      <button type="button" className="ac-artwork-archive" onClick={handleClick} disabled={pending}>
        {pending ? "Memproses..." : archived ? "Aktifkan" : "Arsipkan"}
      </button>
      {error && <p className="cms-archive-error">{error}</p>}
    </>
  );
}
