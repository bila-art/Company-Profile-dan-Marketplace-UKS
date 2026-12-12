"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { prepareActivityUploadAction, saveActivityAction } from "@/app/admin/(cms)/event/actions";
import Icon from "@/components/ui/Icon";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActivityEdit, ActivityFormValues } from "@/lib/types/content";
import { ARTWORK_BUCKET, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/utils/artworkImages";
import AdminDatePicker from "./AdminDatePicker";

const EMPTY_VALUES: ActivityFormValues = { title: "", activityDate: "", endDate: "", location: "", description: "" };

// Form tambah / ubah kegiatan. Kalau "initial" diisi berarti mode ubah.
export default function ActivityForm({ initial }: { initial?: ActivityEdit }) {
  const router = useRouter();
  const [values, setValues] = useState<ActivityFormValues>(initial?.values ?? EMPTY_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Poster: yang sudah tersimpan (savedUrl) atau file baru yang belum diunggah (file)
  const [savedUrl, setSavedUrl] = useState<string | null>(initial?.imageUrl ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadedPath = useRef<string | null>(null); // supaya file tidak terkirim dua kali bila simpan gagal

  // Next.js menyimpan halaman yang ditinggalkan (isiannya ikut tersimpan). Untuk tambah kegiatan,
  // isian dikosongkan saat halaman ditinggalkan, jadi saat dibuka lagi form sudah bersih.
  // Mode ubah (initial ada) tidak disentuh.
  useEffect(() => {
    if (initial) return;
    return () => {
      setValues(EMPTY_VALUES);
      setErrors({});
      setError(null);
      setSaving(false);
      setSavedUrl(null);
      setFile(null);
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
      uploadedPath.current = null;
    };
  }, [initial]);

  function setField(name: keyof ActivityFormValues, value: string) {
    setValues((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: "" }));
  }

  function pickFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    if (!IMAGE_TYPES[selected.type]) return setError("Poster harus berformat JPEG, PNG, atau WebP.");
    if (selected.size > MAX_IMAGE_BYTES) return setError("Ukuran poster maksimal 5 MB.");

    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    uploadedPath.current = null;
    if (fileInput.current) fileInput.current.value = ""; // supaya file yang sama bisa dipilih lagi
  }

  function removePoster() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setSavedUrl(null);
    uploadedPath.current = null;
  }

  // Periksa isian di browser dulu (server tetap memeriksa ulang)
  function validate(): Record<string, string> {
    const found: Record<string, string> = {};
    if (!values.title.trim()) found.title = "Judul kegiatan wajib diisi.";
    if (!values.activityDate) found.activityDate = "Tanggal mulai wajib dipilih.";
    if (values.endDate && values.activityDate && values.endDate < values.activityDate) {
      found.endDate = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    }
    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setError("Masih ada isian yang belum lengkap.");
      return;
    }
    setSaving(true);

    try {
      // 1) Poster baru: minta tiket ke server, lalu kirim file langsung ke Storage
      if (file && !uploadedPath.current) {
        const prepared = await prepareActivityUploadAction({ type: file.type, size: file.size });
        if (prepared.error || !prepared.ticket) return setError(prepared.error ?? "Gagal menyiapkan unggah poster.");

        const supabase = createSupabaseBrowserClient();
        const { error: uploadError } = await supabase.storage
          .from(ARTWORK_BUCKET)
          .uploadToSignedUrl(prepared.ticket.path, prepared.ticket.token, file);
        if (uploadError) return setError("Poster gagal diunggah. Coba lagi, ya.");
        uploadedPath.current = prepared.ticket.path;
      }

      // 2) Simpan data kegiatan
      const result = await saveActivityAction({
        id: initial?.id,
        values,
        imagePath: file ? (uploadedPath.current ?? undefined) : undefined,
        removeImage: !file && !savedUrl && !!initial?.imageUrl, // poster lama dihapus tanpa pengganti
      });
      if (result.error) return setError(result.error);

      router.push("/admin/event");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Periksa koneksi internetmu, lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const posterSrc = preview ?? savedUrl;

  return (
    <form className="ac-editor cms-editor cms-activity-editor" onSubmit={handleSubmit} noValidate>
      <section className="ac-form-card">
        <h3>Informasi Kegiatan</h3>
        <div className="cms-form-grid">
          <label className={`ac-field cms-wide ${errors.title ? "has-error" : ""}`}>
            <span>Nama Event</span>
            <input value={values.title} onChange={(e) => setField("title", e.target.value)} maxLength={200} placeholder="Masukkan nama event" />
            {errors.title && <small className="error">{errors.title}</small>}
          </label>

          <div className={`ac-field ${errors.activityDate ? "has-error" : ""}`}>
            <span>Tanggal Mulai</span>
            <AdminDatePicker
              label="Tanggal mulai"
              value={values.activityDate}
              error={!!errors.activityDate}
              maxToday={false} // kegiatan boleh di masa depan
              onChange={(iso) => setField("activityDate", iso)}
            />
            {errors.activityDate && <small className="error">{errors.activityDate}</small>}
          </div>

          <div className={`ac-field ${errors.endDate ? "has-error" : ""}`}>
            <span>Tanggal Selesai</span>
            <AdminDatePicker
              label="Tanggal selesai"
              value={values.endDate}
              error={!!errors.endDate}
              maxToday={false}
              onChange={(iso) => setField("endDate", iso)}
            />
            {values.endDate ? (
              <button type="button" className="cms-clear-date" onClick={() => setField("endDate", "")}>
                Hapus tanggal selesai
              </button>
            ) : (
              <small>Kosongkan bila kegiatan hanya satu hari.</small>
            )}
            {errors.endDate && <small className="error">{errors.endDate}</small>}
          </div>

          <label className="ac-field cms-wide">
            <span>Lokasi</span>
            <input value={values.location} onChange={(e) => setField("location", e.target.value)} maxLength={200} placeholder="Masukkan lokasi event" />
          </label>

          <label className="ac-field cms-wide">
            <span>Deskripsi</span>
            <textarea
              value={values.description}
              onChange={(e) => setField("description", e.target.value)}
              rows={6}
              maxLength={2000}
              placeholder="Tulis deskripsi singkat event..."
            />
          </label>
        </div>
      </section>

      <aside className="ac-form-side">
        <section className="ac-form-card">
          <h3>Poster / Foto Kegiatan</h3>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickFile(e.target.files?.[0])} />

          {posterSrc ? (
            <div className="cms-poster">
              <img src={posterSrc} alt="Poster kegiatan" />
              <div className="cms-image-actions">
                <button type="button" onClick={() => fileInput.current?.click()} aria-label="Ganti poster">
                  <Icon name="image" size={14} />
                </button>
                <button type="button" className="danger" onClick={removePoster} aria-label="Hapus poster">
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="ac-dropzone" onClick={() => fileInput.current?.click()}>
              <Icon name="image" size={26} />
              <strong>Pilih poster</strong>
              <span>JPEG, PNG, atau WebP. Maks. 5 MB. Tanpa poster, situs memakai gambar bawaan.</span>
            </button>
          )}
        </section>

        {error && (
          <div className="ac-alert" role="alert">
            {error}
          </div>
        )}
        <div className="ac-form-actions">
          <Link href="/admin/event" className="ac-button outline">
            Batal
          </Link>
          <button type="submit" className="ac-button primary" disabled={saving}>
            {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Simpan Kegiatan"}
          </button>
        </div>
      </aside>
    </form>
  );
}
