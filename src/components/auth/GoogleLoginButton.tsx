"use client";

import { useFormStatus } from "react-dom";
import GoogleMark from "@/components/ui/GoogleMark";

// Tombol di dalam <form>. useFormStatus memberi tahu saat form sedang diproses,
// supaya tombol tidak bisa diklik dua kali.
export default function GoogleLoginButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" className="button button-outline" disabled={pending}>
      <GoogleMark /> {pending ? "Membuka Google..." : "Lanjutkan dengan Google"}
    </button>
  );
}
