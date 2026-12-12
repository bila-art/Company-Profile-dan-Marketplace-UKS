"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveProfileContactAction } from "@/app/admin/(cms)/pengaturan/actions";
import type { ProfileContactValues } from "@/lib/types/content";

// Form Pengaturan: kontak resmi UKS (tabel org_profile)
export default function ProfileContactForm({ initial }: { initial: ProfileContactValues }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function setField(name: keyof ProfileContactValues, value: string) {
    setValues((old) => ({ ...old, [name]: value }));
    setMessage(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!values.address.trim()) {
      setError("Alamat sekretariat wajib diisi.");
      return;
    }

    startTransition(async () => {
      const result = await saveProfileContactAction(values);
      if (result.error) setError(result.error);
      else setMessage(result.message ?? "Tersimpan.");
    });
  }

  return (
    <form className="ac-form-card cms-single-form" onSubmit={handleSubmit} noValidate>
      <h3>Kontak Resmi UKS</h3>
      <div className="cms-form-grid">
        <label className="ac-field">
          <span>Email Resmi</span>
          <input
            type="email"
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            maxLength={255}
            placeholder="uks@pnp.ac.id"
          />
        </label>
        <label className="ac-field">
          <span>Telepon / WhatsApp Narahubung</span>
          <input
            inputMode="tel"
            value={values.phone}
            onChange={(e) => setField("phone", e.target.value)}
            maxLength={20}
            placeholder="0812-3456-7890"
          />
        </label>
        <label className="ac-field cms-wide">
          <span>Alamat Sekretariat</span>
          <textarea value={values.address} onChange={(e) => setField("address", e.target.value)} rows={3} />
        </label>
        <label className="ac-field cms-wide">
          <span>Instagram</span>
          <input
            value={values.instagram}
            onChange={(e) => setField("instagram", e.target.value)}
            maxLength={100}
            placeholder="@uks.pnp atau https://instagram.com/uks.pnp"
          />
          <small>Boleh berupa username atau tautan lengkap.</small>
        </label>
      </div>

      {error && (
        <div className="ac-alert" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="cms-success" role="status">
          {message}
        </div>
      )}
      <div className="ac-form-actions">
        <button type="submit" className="ac-button primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
