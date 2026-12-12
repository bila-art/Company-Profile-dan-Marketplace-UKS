import { revalidatePath, updateTag } from "next/cache";

// Dipanggil Server Action Admin setelah konten (profil / kontak / kegiatan) berubah.
// - updateTag("content")  : buang cache ContentService (data langsung dibaca ulang)
// - revalidatePath(...)   : buang cache halaman publik yang memakai data tersebut.
//   Footer ada di layout utama, jadi seluruh situs ("/" tipe layout) ikut diperbarui.
export function revalidateContent(): void {
  updateTag("content");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/tentang");
  revalidatePath("/galeri");
}
