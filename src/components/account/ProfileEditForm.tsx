"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { updateProfileAction } from "@/app/akun/actions";
import { AVATAR_TYPES, MAX_NAME_LENGTH } from "@/lib/utils/avatar";
import Icon from "@/components/ui/Icon";
import Avatar from "./Avatar";

type ProfileEditFormProps = {
  fullName: string;
  email: string;
  displayName: string; // nama untuk huruf pertama di foto bila belum punya foto
  avatarUrl: string | null;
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

// Form profil yang langsung terbuka: foto, nama, dan email (email hanya ditampilkan, tidak bisa diubah)
export default function ProfileEditForm({ fullName, email, displayName, avatarUrl }: ProfileEditFormProps) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(fullName);
  const [photo, setPhoto] = useState<File | null>(null); // foto baru yang sudah dikecilkan
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  // Tombol Batal: kembalikan nama dan foto ke keadaan semula (yang tersimpan di akun)
  const resetForm = () => {
    if (preview) URL.revokeObjectURL(preview);
    setName(fullName);
    setPhoto(null);
    setPreview(null);
    setError(null);
    setSaved(false);
  };

  // Pembeli memilih foto: cek jenisnya, lalu kecilkan dan tampilkan pratinjaunya
  async function handlePick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setSaved(false);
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
      if (preview) URL.revokeObjectURL(preview);
      setPhoto(null);
      setPreview(null);
      setSaved(true);
      router.refresh(); // muat ulang data supaya nama / foto baru langsung tampil
    });
  }

  return (
    <form className="profile-form form-grid profile-edit" onSubmit={handleSubmit}>
      {/* Foto profil saat ini (atau pratinjau foto baru) */}
      <div className="wide profile-photo-row">
        <div className="profile-avatar-edit">
          {preview ? <img className="profile-avatar" src={preview} alt="Pratinjau foto baru" /> : <Avatar name={displayName} url={avatarUrl} />}
          {/* Ikon kamera + plus di sebelah foto: klik untuk memilih foto baru */}
          <button
            type="button"
            className="profile-camera-btn"
            onClick={() => fileInput.current?.click()}
            disabled={pending}
            aria-label="Ubah foto profil"
            title="Ubah foto profil"
          >
            <Icon name="camera" size={18} />
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(event) => handlePick(event.target.files?.[0])}
        />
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
      {saved && (
        <p className="wide profile-success" role="status">
          Profil berhasil diperbarui.
        </p>
      )}

      <div className="wide profile-buttons">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Ganti Profil"}
        </button>
        <button type="button" className="button button-ghost" onClick={resetForm} disabled={pending}>
          Batal
        </button>
      </div>
    </form>
  );
}
