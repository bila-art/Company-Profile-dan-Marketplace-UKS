"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { prepareUploadsAction, saveArtworkAction } from "@/app/admin/(cms)/karya/actions";
import Icon from "@/components/ui/Icon";
import AdminDatePicker from "./AdminDatePicker";
import AdminSelect from "./AdminSelect";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { CATEGORIES } from "@/lib/types/artwork";
import type { AdminArtworkEdit, ArtworkFormValues } from "@/lib/types/artwork";
import { TECHNIQUES } from "@/lib/utils/artworkFilter";
import { displayToIso, isoToDisplay } from "@/lib/utils/dateInput";
import { ARTWORK_BUCKET, IMAGE_TYPES, MAX_IMAGES, MAX_IMAGE_BYTES } from "@/lib/utils/artworkImages";

// Satu foto di daftar: foto lama (punya id) atau foto baru yang belum diunggah (punya file)
type ImageItem = { key: string; id?: string; url: string; file?: File };

const EMPTY_VALUES: ArtworkFormValues = {
  title: "",
  category: "",
  price: "",
  weightGram: "",
  status: "AVAILABLE",
  artist: "",
  theme: "",
  year: "",
  technique: "",
  size: "",
  meaning: "",
  note: "",
};

// "60 x 80 cm" -> ["60", "80"]. null bila formatnya tidak dikenal
function parseSize(text: string): [string, string] | null {
  const match = text.match(/^\s*(\d+(?:[.,]\d+)?)\s*[xX×]\s*(\d+(?:[.,]\d+)?)\s*(?:cm)?\s*$/);
  return match ? [match[1].replace(",", "."), match[2].replace(",", ".")] : null;
}

// 1250000 -> "1.250.000"
const withDots = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Form tambah / ubah karya. Kalau "initial" diisi berarti mode ubah.
export default function ArtworkForm({ initial }: { initial?: AdminArtworkEdit }) {
  const router = useRouter();
  const [values, setValues] = useState<ArtworkFormValues>(initial?.values ?? EMPTY_VALUES);
  // Ukuran di database berupa teks "60 x 80 cm"; di form dipecah menjadi lebar dan tinggi
  const [width, setWidth] = useState(() => parseSize(initial?.values.size ?? "")?.[0] ?? "");
  const [height, setHeight] = useState(() => parseSize(initial?.values.size ?? "")?.[1] ?? "");
  const legacySize = initial && !parseSize(initial.values.size) ? initial.values.size : ""; // ukuran lama yang tidak bisa dipecah
  // Berat di database dalam gram; di form dalam kilogram
  const [weightKg, setWeightKg] = useState(() => (initial ? String(Number(initial.values.weightGram) / 1000) : ""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ImageItem[]>(
    initial?.images.map((image) => ({ key: image.id, id: image.id, url: image.url })) ?? []
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  // Foto yang sedang ditarik dan foto yang sedang dilewati saat menarik
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);
  // Foto baru yang sudah terkirim ke Storage (supaya tidak terkirim dua kali bila simpan gagal)
  const uploaded = useRef(new Map<string, string>());

  // Next.js menyimpan halaman yang ditinggalkan (isiannya ikut tersimpan). Untuk tambah karya,
  // isian dikosongkan saat halaman ditinggalkan, jadi saat dibuka lagi form sudah bersih.
  // Mode ubah (initial ada) tidak disentuh.
  useEffect(() => {
    if (initial) return;
    const uploadedPaths = uploaded.current;
    return () => {
      setValues(EMPTY_VALUES);
      setWidth("");
      setHeight("");
      setWeightKg("");
      setImages([]);
      setErrors({});
      setError(null);
      setSaving(false);
      uploadedPaths.clear();
    };
  }, [initial]);

  function setField(name: keyof ArtworkFormValues, value: string) {
    setValues((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: "" })); // pesan error hilang saat kolomnya diperbaiki
  }

  const clearError = (key: string) => setErrors((old) => ({ ...old, [key]: "" }));

  // ---------- Foto ----------
  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    setError(null);

    const added: ImageItem[] = [];
    for (const file of Array.from(fileList)) {
      if (!IMAGE_TYPES[file.type]) {
        setError(`"${file.name}" dilewati. Foto harus berformat JPEG, PNG, atau WebP.`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setError(`"${file.name}" dilewati. Ukuran satu foto maksimal 5 MB.`);
        continue;
      }
      if (images.length + added.length >= MAX_IMAGES) {
        setError(`Foto maksimal ${MAX_IMAGES} per karya.`);
        break;
      }
      added.push({ key: crypto.randomUUID(), url: URL.createObjectURL(file), file });
    }

    if (added.length > 0) {
      setImages([...images, ...added]);
    }
    if (fileInput.current) fileInput.current.value = ""; // supaya file yang sama bisa dipilih lagi
  }

  function removeImage(key: string) {
    const item = images.find((image) => image.key === key);
    if (item?.file) URL.revokeObjectURL(item.url);

    const rest = images.filter((image) => image.key !== key);
    setImages(rest);
  }

  // Foto paling atas otomatis menjadi foto utama (lihat primaryIndex saat simpan)
  // Tarik-lepas: foto yang ditarik pindah ke posisi foto tujuan
  function dropOn(targetKey: string) {
    const from = images.findIndex((item) => item.key === dragKey);
    const to = images.findIndex((item) => item.key === targetKey);
    setDragKey(null);
    setOverKey(null);
    if (from < 0 || to < 0 || from === to) return;

    const copy = [...images];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    setImages(copy);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setImages(copy);
  }

  // ---------- Simpan ----------
  // Periksa isian di browser dulu (server tetap memeriksa ulang). Mengembalikan pesan per kolom.
  function validate(): Record<string, string> {
    const found: Record<string, string> = {};
    const kg = Number(weightKg.replace(",", "."));
    const useLegacySize = !width && !height && legacySize !== "";

    if (!values.title.trim()) found.title = "Judul wajib diisi.";
    if (!values.artist.trim()) found.artist = "Nama seniman wajib diisi.";
    if (!values.category) found.category = "Pilih kategori karya.";
    if (!useLegacySize && !(Number(width) > 0)) found.width = "Lebar wajib diisi.";
    if (!useLegacySize && !(Number(height) > 0)) found.height = "Tinggi wajib diisi.";
    if (!values.year.trim()) found.year = "Tanggal pembuatan wajib dipilih.";
    if (!(Number(values.price) > 0)) found.price = "Harga wajib diisi.";
    if (!(kg > 0) || kg > 100) found.weight = "Isi berat dalam kg (maksimal 100).";
    if (!values.theme.trim()) found.theme = "Tema wajib diisi.";
    if (!values.meaning.trim()) found.meaning = "Makna karya wajib diisi.";
    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const found = validate();
    if (Object.keys(found).length > 0 || images.length === 0) {
      setErrors(found);
      setError(images.length === 0 ? "Unggah minimal 1 foto karya." : "Masih ada isian yang belum lengkap.");
      // Gulir ke isian pertama yang bermasalah
      setTimeout(() => document.querySelector(".cms-form-grid .has-error")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return;
    }
    setSaving(true);

    try {
      // 1) Foto baru: minta tiket ke server, lalu kirim file langsung ke Storage
      const newItems = images.filter((item) => item.file && !uploaded.current.has(item.key));
      if (newItems.length > 0) {
        const prepared = await prepareUploadsAction(newItems.map((item) => ({ type: item.file!.type, size: item.file!.size })));
        if (prepared.error) return setError(prepared.error);

        const supabase = createSupabaseBrowserClient();
        for (const [index, item] of newItems.entries()) {
          const ticket = prepared.tickets[index];
          const { error: uploadError } = await supabase.storage
            .from(ARTWORK_BUCKET)
            .uploadToSignedUrl(ticket.path, ticket.token, item.file!);
          if (uploadError) return setError(`Foto "${item.file!.name}" gagal diunggah. Coba lagi, ya.`);
          uploaded.current.set(item.key, ticket.path);
        }
      }

      // 2) Simpan data karya + urutan foto (urutan array = urutan tampil)
      const useLegacySize = !width && !height && legacySize !== "";
      const result = await saveArtworkAction({
        id: initial?.id,
        values: {
          ...values,
          size: useLegacySize ? legacySize : `${width} x ${height} cm`,
          weightGram: String(Math.round(Number(weightKg.replace(",", ".")) * 1000)), // kg -> gram
        },
        images: images.map((item) => (item.id ? { id: item.id } : { path: uploaded.current.get(item.key) })),
        primaryIndex: 0, // foto paling atas selalu menjadi foto utama
      });
      if (result.error) return setError(result.error);

      // Status Terjual tidak memindahkan karya ke arsip; kembali ke tab asalnya
      router.push(initial?.isArchived ? "/admin/karya/arsip" : "/admin/karya");
    } catch {
      setError("Terjadi kesalahan. Periksa koneksi internetmu, lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const fieldError = (key: string) => (errors[key] ? <small className="error">{errors[key]}</small> : null);
  const cls = (key: string, extra = "") => `ac-field ${extra} ${errors[key] ? "has-error" : ""}`;
  // Teknik lama yang tidak ada di daftar tetap ditampilkan supaya tidak hilang saat disimpan
  const techniques = values.technique && !TECHNIQUES.includes(values.technique) ? [...TECHNIQUES, values.technique] : TECHNIQUES;
  const yearIso = displayToIso(values.year); // tanggal pembuatan dalam bentuk 2025-11-28 ("" bila data lama hanya tahun)

  return (
    <form className="ac-editor cms-editor" onSubmit={handleSubmit} noValidate>
      <section className="ac-form-card">
        <h3>Informasi Karya</h3>

        <div className="cms-form-grid">
          <label className={cls("title")}>
            <span>Judul</span>
            <input value={values.title} onChange={(e) => setField("title", e.target.value)} maxLength={120} placeholder="Judul karya" />
            {fieldError("title")}
          </label>

          <label className={cls("artist")}>
            <span>Seniman</span>
            <input value={values.artist} onChange={(e) => setField("artist", e.target.value)} placeholder="Nama seniman" />
            {fieldError("artist")}
          </label>

          <div className={cls("category")}>
            <span>Kategori</span>
            <AdminSelect
              label="Kategori"
              value={values.category}
              placeholder="Pilih kategori"
              error={!!errors.category}
              onChange={(value) => setField("category", value)}
              options={CATEGORIES.map((category) => ({ value: category, label: category }))}
            />
            {fieldError("category")}
          </div>

          <div className={cls("technique")}>
            <span>Teknik / Media</span>
            <AdminSelect
              label="Teknik / Media"
              value={values.technique}
              placeholder="Pilih teknik"
              onChange={(value) => setField("technique", value)}
              options={techniques.map((technique) => ({ value: technique, label: technique }))}
            />
          </div>

          <label className={cls("width")}>
            <span>Lebar (cm)</span>
            <input
              inputMode="decimal"
              value={width}
              onChange={(e) => {
                setWidth(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                clearError("width");
              }}
              placeholder="Contoh: 60"
            />
            {fieldError("width")}
          </label>

          <label className={cls("height")}>
            <span>Tinggi (cm)</span>
            <input
              inputMode="decimal"
              value={height}
              onChange={(e) => {
                setHeight(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                clearError("height");
              }}
              placeholder="Contoh: 80"
            />
            {fieldError("height")}
          </label>
          {legacySize && !width && !height && (
            <small className="cms-legacy cms-wide">Ukuran tersimpan: {legacySize}. Isi lebar dan tinggi untuk menggantinya.</small>
          )}

          <div className={cls("year")}>
            <span>Tanggal Pembuatan</span>
            <AdminDatePicker
              label="Tanggal pembuatan"
              value={yearIso}
              error={!!errors.year}
              onChange={(iso) => setField("year", iso ? isoToDisplay(iso) : "")}
            />
            {values.year && !yearIso && <small>Tersimpan sebelumnya: {values.year}. Pilih tanggal untuk menggantinya.</small>}
            {fieldError("year")}
          </div>

          <label className={cls("price")}>
            <span>Harga (Rp)</span>
            <input
              inputMode="numeric"
              value={withDots(values.price)}
              onChange={(e) => setField("price", e.target.value.replace(/\D/g, ""))}
              placeholder="Contoh: 1.250.000"
            />
            <small>Ditetapkan pembuat karya dan sudah termasuk packing kayu.</small>
            {fieldError("price")}
          </label>

          <label className={cls("weight")}>
            <span>Berat termasuk kemasan kayu (kg)</span>
            <input
              inputMode="decimal"
              value={weightKg}
              onChange={(e) => {
                setWeightKg(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                clearError("weight");
              }}
              placeholder="Contoh: 2.8"
            />
            <small>Dipakai RajaOngkir untuk menghitung ongkir.</small>
            {fieldError("weight")}
          </label>

          <div className="ac-field">
            <span>Status</span>
            <AdminSelect
              label="Status"
              value={values.status}
              onChange={(value) => setField("status", value as ArtworkFormValues["status"])}
              options={[
                { value: "AVAILABLE", label: "Tersedia" },
                { value: "SOLD", label: "Terjual" },
              ]}
            />
          </div>

          <label className={cls("theme", "cms-wide")}>
            <span>Tema</span>
            <input value={values.theme} onChange={(e) => setField("theme", e.target.value)} placeholder="Contoh: Alam dan masa kecil" />
            {fieldError("theme")}
          </label>

          <label className={cls("meaning", "cms-wide")}>
            <span>Makna karya</span>
            <textarea value={values.meaning} onChange={(e) => setField("meaning", e.target.value)} rows={3} placeholder="Pesan atau makna di balik karya ini..." />
            {fieldError("meaning")}
          </label>

          <label className="ac-field cms-wide">
            <span>Deskripsi</span>
            <textarea value={values.note} onChange={(e) => setField("note", e.target.value)} rows={4} placeholder="Ceritakan inspirasi dan karakter karya..." />
          </label>
        </div>
      </section>

      <aside className="ac-form-side">
        <section className="ac-form-card">
          <h3>Foto Karya</h3>

          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(e) => addFiles(e.target.files)}
          />
          <button type="button" className="ac-dropzone" onClick={() => fileInput.current?.click()}>
            <Icon name="image" size={26} />
            <strong>Pilih foto</strong>
            <span>JPEG, PNG, atau WebP. Maks. 5 MB per foto, hingga {MAX_IMAGES} foto.</span>
          </button>

          {images.length > 0 && (
            <ul className="cms-images">
              {images.map((item, index) => {
                const primary = index === 0;
                // Garis penanda tempat foto akan jatuh: di bawah bila ditarik ke bawah, di atas bila ke atas
                const dragIndex = images.findIndex((image) => image.key === dragKey);
                const dropMark = overKey === item.key && dragKey !== item.key ? (dragIndex < index ? "drop-after" : "drop-before") : "";
                return (
                  <li
                    key={item.key}
                    className={`${primary ? "primary" : ""} ${dragKey === item.key ? "dragging" : ""} ${dropMark}`}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", item.key); // Firefox butuh data agar drag mulai
                      setDragKey(item.key);
                    }}
                    onDragOver={(e) => {
                      if (!dragKey) return;
                      e.preventDefault(); // tanpa ini, drop ditolak browser
                      setOverKey(item.key);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      dropOn(item.key);
                    }}
                    onDragEnd={() => {
                      setDragKey(null);
                      setOverKey(null);
                    }}
                  >
                    <img src={item.url} alt={`Foto ${index + 1}`} draggable={false} />
                    <div>
                      <strong>{primary ? "Foto utama" : `Foto ${index + 1}`}</strong>
                      <small>{item.file ? "Baru, belum disimpan" : "Tersimpan"}</small>
                      <div className="cms-image-actions">
                        <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} aria-label="Geser ke atas">
                          <Icon name="up" size={14} />
                        </button>
                        <button type="button" onClick={() => moveImage(index, 1)} disabled={index === images.length - 1} aria-label="Geser ke bawah">
                          <Icon name="down" size={14} />
                        </button>
                        <button type="button" className="danger" onClick={() => removeImage(item.key)} aria-label="Hapus foto">
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="cms-hint">Tarik foto ke atas atau ke bawah (atau pakai tombol panah) untuk mengatur urutan. Foto paling atas menjadi foto utama di katalog.</p>
        </section>

        {initial?.hasOrders && (
          <div className="ac-alert locked">
            <strong>Karya ini sudah pernah dipesan.</strong>
            <span>Karya seperti ini tidak dihapus permanen, hanya dipindahkan ke Arsip Karya.</span>
          </div>
        )}
        {error && (
          <div className="ac-alert" role="alert">
            {error}
          </div>
        )}

        <div className="ac-form-actions">
          <Link href="/admin/karya" className="ac-button outline">
            Batal
          </Link>
          <button type="submit" className="ac-button primary" disabled={saving}>
            {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Simpan Karya"}
          </button>
        </div>
      </aside>
    </form>
  );
}
