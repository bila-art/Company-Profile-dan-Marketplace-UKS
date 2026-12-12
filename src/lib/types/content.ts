// Tipe data konten Company Profile, sesuai kolom tabel di Supabase.
// Nanti bisa diganti dengan tipe hasil "supabase gen types".

// Tabel org_profile (hanya 1 baris)
export type OrgProfile = {
  id: number | string;
  name: string | null;
  about: string | null;
  vision: string | null;
  mission: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  instagram: string | null;
};

// Tabel activities (galeri kegiatan)
export type Activity = {
  id: number | string;
  title: string;
  description: string | null;
  image_url: string | null;
  activity_date: string; // format dari Supabase, contoh "2026-04-24"
};

// Data kegiatan yang sudah diolah oleh ContentService, siap ditampilkan di kartu
export type ActivityCardData = Activity & {
  day: string; // "24"
  month: string; // "APR"
  dateLabel: string; // "24 April 2026"
  period: "upcoming" | "past"; // akan datang / sudah lewat
  statusLabel: "Segera" | "Akan datang" | "Selesai";
  location: string | null; // dibaca dari baris "Lokasi:" di description
  endDateLabel: string | null; // "26 Desember 2026" bila ada tanggal selesai
};

// ---------------------------------------------------------
// Tipe untuk panel Admin (Kelola Event, Kelola Konten, Pengaturan)
// ---------------------------------------------------------

// Isian form profil organisasi (menu Kelola Konten)
export type ProfileContentValues = {
  name: string;
  about: string;
  vision: string;
  mission: string;
};

// Isian form kontak resmi (menu Pengaturan)
export type ProfileContactValues = {
  email: string;
  phone: string;
  address: string;
  instagram: string;
};

// Isian form kegiatan. activityDate berbentuk "2026-12-20" (sama dengan kolom date di database)
// Tanggal Selesai dan Lokasi tidak punya kolom sendiri (tabel tidak boleh ditambah),
// jadi disimpan sebagai baris berlabel di awal kolom description.
export type ActivityFormValues = {
  title: string;
  activityDate: string; // Tanggal Mulai
  endDate: string; // Tanggal Selesai ("" bila tidak diisi)
  location: string;
  description: string;
};

// Data yang dikirim form kegiatan ke Server Action.
// imagePath = lokasi foto baru yang sudah diunggah ke Storage. removeImage = hapus poster lama.
export type SaveActivityInput = {
  id?: string;
  values: ActivityFormValues;
  imagePath?: string;
  removeImage?: boolean;
};

// Data satu kegiatan untuk form ubah
export type ActivityEdit = {
  id: string;
  values: ActivityFormValues;
  imageUrl: string | null;
};
