"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type AuthState = {
  error?: string;
};

export async function loginAdmin(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email dan password wajib diisi.",
    };
  }

  const supabase = await createClient();

  // Login menggunakan Supabase Auth.
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error: "Email atau password yang Anda masukkan salah.",
    };
  }

  // Periksa apakah akun merupakan Super Admin.
  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", data.user.id)
    .eq("role", "super_admin")
    .eq("aktif", true)
    .maybeSingle();

  if (adminError || !admin) {
    // Jika bukan admin, langsung keluarkan session.
    await supabase.auth.signOut();

    return {
      error: "Akun ini tidak memiliki akses administrator.",
    };
  }

  // Redirect setelah login berhasil.
  redirect("/admin/dashboard");
}

export async function logoutAdmin() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/admin/login");
}