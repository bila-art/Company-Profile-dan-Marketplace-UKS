"use client";

import { useActionState, useState } from "react";
import { adminLoginAction } from "@/app/auth/actions";

// Form login Admin. useActionState menyimpan pesan error dari server.
export default function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(adminLoginAction, { error: null, email: "" });
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      {state.error && (
        <div className="ac-alert error" role="alert">
          {state.error}
        </div>
      )}
      <form action={formAction}>
        <label className="ac-field">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="username" defaultValue={state.email} />
        </label>
        <label className="ac-field">
          <span>Kata Sandi</span>
          <div className="ac-password">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Tutup" : "Lihat"}
            </button>
          </div>
        </label>
        <button type="submit" className="ac-button primary" disabled={pending}>
          <span>{pending ? "Sedang masuk..." : "Masuk"}</span>
        </button>
      </form>
    </>
  );
}
