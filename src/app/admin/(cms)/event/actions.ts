"use server";

import { deleteActivity, prepareActivityUpload, saveActivity } from "@/services/ContentService";
import type { AdminActionResult, UploadTicket } from "@/lib/types/artwork";
import type { SaveActivityInput } from "@/lib/types/content";
import { revalidateContent } from "@/lib/utils/revalidateContent";

// Server Action kegiatan. Setiap fungsi di service memeriksa sendiri bahwa pemanggilnya ADMIN.

// Minta tiket unggah poster (file-nya sendiri dikirim browser langsung ke Storage)
export async function prepareActivityUploadAction(file: {
  type: string;
  size: number;
}): Promise<{ error: string | null; ticket: UploadTicket | null }> {
  return prepareActivityUpload(file);
}

// Tambah atau ubah kegiatan
export async function saveActivityAction(input: SaveActivityInput): Promise<AdminActionResult> {
  const result = await saveActivity(input);
  if (!result.error) revalidateContent(); // Beranda & Galeri langsung menampilkan data baru
  return result;
}

// Hapus kegiatan
export async function deleteActivityAction(id: string): Promise<AdminActionResult> {
  const result = await deleteActivity(id);
  if (!result.error) revalidateContent();
  return result;
}
