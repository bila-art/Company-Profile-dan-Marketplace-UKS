"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveProfileContentAction } from "@/app/admin/(cms)/konten/actions";
import type { ProfileContentValues } from "@/lib/types/content";

// Form Kelola Konten: nama, tentang, visi, dan misi UKS (tabel org_profile)
export default function ProfileContentForm({ initial }: { initial: ProfileContentValues }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function setField(name: keyof ProfileContentValues, value: string) {
    setValues((old) => ({ ...old, [name]: value }));
    setMessage(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    // Periksa di browser dulu (server tetap memeriksa ulang)
    if (!values.name.trim() || !values.about.trim() || !values.vision.trim() || !values.mission.trim()) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    startTransition(async () => {
      const result = await saveProfileContentAction(values);
      if (result.error) setError(result.error);
      else setMessage(result.message ?? "Tersimpan.");
    });
  }

  return (
    <form className="ac-form-card cms-single-form" onSubmit={handleSubmit} noValidate>
      <h3>Profil Organisasi</h3>
      <div className="cms-form-grid">
        <label className="ac-field cms-wide">
          <span>Nama Organisasi</span>
          <input value={values.name} onChange={(e) => setField("name", e.target.value)} maxLength={150} />
        </label>
        <label className="ac-field cms-wide">
          <span>Tentang Kami</span>
          <textarea value={values.about} onChange={(e) => setField("about", e.target.value)} rows={5} />
          <small>Tampil di Beranda dan halaman Tentang Kami.</small>
        </label>
        <label className="ac-field cms-wide">
          <span>Visi</span>
          <textarea value={values.vision} onChange={(e) => setField("vision", e.target.value)} rows={3} />
        </label>
        <label className="ac-field cms-wide">
          <span>Misi</span>
          <textarea value={values.mission} onChange={(e) => setField("mission", e.target.value)} rows={4} />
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
