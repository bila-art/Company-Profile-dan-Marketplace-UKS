"use server";

import { redirect } from "next/navigation";
import { loginAdmin, logout, startGoogleLogin } from "@/services/AuthService";

// Server Action: fungsi di server yang dipanggil langsung dari <form>

export async function googleLoginAction() {
  const url = await startGoogleLogin();
  redirect(url ?? "/login?error=1"); // pindah ke halaman login Google
}

export type AdminLoginState = { error: string | null; email: string };

export async function adminLoginAction(
  _previous: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const error = await loginAdmin(email, password);
  if (error) return { error, email };

  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/");
}
