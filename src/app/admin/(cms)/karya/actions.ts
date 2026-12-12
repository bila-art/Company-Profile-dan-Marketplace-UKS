"use server";

import { updateTag } from "next/cache";
import { deleteArtwork, prepareUploads, saveArtwork, setArtworkArchived } from "@/services/AdminArtworkService";
import type { AdminActionResult, SaveArtworkInput, UploadTicket } from "@/lib/types/artwork";

// Server Action karya. Setiap fungsi di service memeriksa sendiri bahwa pemanggilnya ADMIN,
// jadi pembeli yang memanggil action ini langsung ditolak.

// Minta tiket unggah foto (file-nya sendiri dikirim browser langsung ke Storage)
export async function prepareUploadsAction(
  files: { type: string; size: number }[]
): Promise<{ error: string | null; tickets: UploadTicket[] }> {
  return prepareUploads(files);
}

// Tambah atau ubah karya
export async function saveArtworkAction(input: SaveArtworkInput): Promise<AdminActionResult> {
  const result = await saveArtwork(input);
  // Buang cache katalog supaya perubahan langsung tampil di halaman publik
  if (!result.error) updateTag("artworks");
  return result;
}

// Hapus karya (atau diarsipkan bila sudah pernah dipesan)
export async function deleteArtworkAction(id: string): Promise<AdminActionResult> {
  const result = await deleteArtwork(id);
  if (!result.error) updateTag("artworks");
  return result;
}

// Pindahkan karya ke Arsip Karya (archived = true) atau aktifkan kembali (false)
export async function archiveArtworkAction(id: string, archived: boolean): Promise<AdminActionResult> {
  const result = await setArtworkArchived(id, archived);
  if (!result.error) updateTag("artworks");
  return result;
}
