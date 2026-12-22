import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getAdmin() {
  const supabase = await createClient();

  // Validasi user langsung ke Supabase Auth.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // Validasi bahwa user adalah satu-satunya Super Admin.
  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id, nama_lengkap, username, email, role, aktif, foto_key")
    .eq("id", user.id)
    .eq("role", "super_admin")
    .eq("aktif", true)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  return {
    ...admin,
    email: admin.email ?? user.email ?? "",
  };
}

export async function requireAdmin() {
  const admin = await getAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}