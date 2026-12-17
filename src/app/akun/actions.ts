"use server";

import { revalidatePath } from "next/cache";
import { updateMyProfile } from "@/services/AuthService";

export type ProfileActionState = { error: string | null };

// Server Action tombol "Simpan" di Edit Profil.
// Hanya "fullName" dan "avatar" yang dibaca dari form. Field lain (termasuk "email") diabaikan.
export async function updateProfileAction(formData: FormData): Promise<ProfileActionState> {
  const fullName = String(formData.get("fullName") ?? "");
  const avatar = formData.get("avatar");

  const error = await updateMyProfile(fullName, avatar instanceof File ? avatar : null);
  if (error) return { error };

  // Nama / foto baru langsung tampil di Profil Saya, menu samping, dan Navbar
  revalidatePath("/akun");
  revalidatePath("/", "layout");
  return { error: null };
}
