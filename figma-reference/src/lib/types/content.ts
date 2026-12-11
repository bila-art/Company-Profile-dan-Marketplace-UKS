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
};
