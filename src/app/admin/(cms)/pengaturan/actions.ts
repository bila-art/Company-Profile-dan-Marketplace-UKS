"use server";

import { saveProfileContact } from "@/services/ContentService";
import type { AdminActionResult } from "@/lib/types/artwork";
import type { ProfileContactValues } from "@/lib/types/content";
import { revalidateContent } from "@/lib/utils/revalidateContent";

// Simpan email, telepon, alamat, dan Instagram. Pemeriksaan role ADMIN ada di dalam service.
export async function saveProfileContactAction(values: ProfileContactValues): Promise<AdminActionResult> {
  const result = await saveProfileContact(values);
  if (!result.error) revalidateContent(); // Footer & Tentang Kami langsung berubah
  return result;
}
