"use server";

import { saveProfileContent } from "@/services/ContentService";
import type { AdminActionResult } from "@/lib/types/artwork";
import type { ProfileContentValues } from "@/lib/types/content";
import { revalidateContent } from "@/lib/utils/revalidateContent";

// Simpan nama, tentang, visi, dan misi. Pemeriksaan role ADMIN ada di dalam service.
export async function saveProfileContentAction(values: ProfileContentValues): Promise<AdminActionResult> {
  const result = await saveProfileContent(values);
  if (!result.error) revalidateContent(); // Beranda & Tentang Kami langsung berubah
  return result;
}
