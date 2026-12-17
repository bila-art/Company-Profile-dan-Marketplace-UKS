"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { updateProfileAction } from "@/app/akun/actions";
import { AVATAR_TYPES, MAX_NAME_LENGTH } from "@/lib/utils/avatar";

type ProfileEditFormProps = {
  fullName: string;
  email: string;
};

const AVATAR_SIZE = 400; // foto dikecilkan jadi 400 x 400 px sebelum diunggah

// Kecilkan foto di browser: dipotong persegi dari tengah, lalu disimpan sebagai JPEG.
// Hasilnya puluhan KB saja, jadi lolos batas ukuran kiriman ke server.
async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  canvas
    .getContext("2d")!
    .drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Foto gagal diproses");
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}

// Tombol "Edit Profil" yang membuka form nama + foto. Email hanya ditampilkan, tidak bisa diubah.
export default function ProfileEditForm({ fullName, email }: ProfileEditFormProps) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(fullName);
  const [photo, setPhoto] = useState<File | null>(null); // foto baru yang sudah dikecilkan
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const openForm = () => {
    setName(fullName);
    setSaved(false);
    setError(null);
    setEditing(true);
  };

  const closeForm = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview(null);
    setError(null);
    setEditing(false);
  };

  // Pembeli memilih foto: cek jenisnya, lalu kecilkan dan tampilkan pratinjaunya
  async function handlePick(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!AVATAR_TYPES[file.type]) return setError("Foto harus berformat JPEG, PNG, atau WebP.");
    try {
      const small = await shrinkImage(file);
      if (preview) URL.revokeObjectURL(preview);
      setPhoto(small);
      setPreview(URL.createObjectURL(small));
    } catch {
      setError("Foto tidak bisa dibaca. Coba foto lain, ya.");
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    // Hanya nama dan foto yang dikirim. Email tidak ikut, dan di server pun diabaikan
    const data = new FormData();
    data.set("fullName", name);
    if (photo) data.set("avatar", photo);

    startTransition(async () => {
      const result = await updateProfileAction(data);
      if (result.error) return setError(result.error);
      closeForm();
      setSaved(true);
      router.refresh(); // muat ulang data supaya nama / foto baru langsung tampil
    });
  }

  if (!editing) {
    return (
      <div className="profile-actions">
        {saved && (
          <p className="profile-success" role="status">
            Profil berhasil diperbarui.
          </p>
        )}
        <button type="button" className="button button-primary" onClick={openForm}>
          Edit Profil
        </button>
      </div>
    );
  }

  return (
    <form className="profile-form form-grid profile-edit" onSubmit={handleSubmit}>
      <div className="wide profile-photo-row">
        {preview ? <img className="profile-avatar" src={preview} alt="Pratinjau foto baru" /> : null}
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(event) => handlePick(event.target.files?.[0])}
        />
        <button type="button" className="button button-ghost" onClick={() => fileInput.current?.click()}>
          {preview ? "Ganti Foto Lagi" : "Pilih Foto Baru"}
        </button>
        <small>JPEG, PNG, atau WebP. Foto otomatis dipotong persegi.</small>
      </div>

      <label className="wide">
        Nama Lengkap
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME_LENGTH} required />
      </label>

      <label className="wide">
        Email
        <input value={email} readOnly disabled aria-describedby="email-note" />
        <small id="email-note">Email berasal dari akun Google-mu, jadi tidak bisa diubah.</small>
      </label>

      {error && (
        <p className="wide profile-error" role="alert">
          {error}
        </p>
      )}

      <div className="wide profile-buttons">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" className="button button-ghost" onClick={closeForm} disabled={pending}>
          Batal
        </button>
      </div>
    </form>
  );
}
