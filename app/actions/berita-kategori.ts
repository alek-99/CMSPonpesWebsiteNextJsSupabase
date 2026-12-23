"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { slugify, type ActionResult } from "@/lib/admin/format";

export interface BeritaKategori {
  id: number;
  nama_kategori: string;
  slug: string;
  deskripsi: string | null;
  dibuat_pada: string;
}

function validateKategori(formData: FormData) {
  const nama_kategori = String(formData.get("nama_kategori") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;

  if (!nama_kategori || nama_kategori.length > 120) {
    throw new Error("Nama kategori wajib diisi (maksimal 120 karakter).");
  }

  const slug = slugify(rawSlug || nama_kategori);
  if (!slug) {
    throw new Error("Slug kategori tidak valid.");
  }

  return { nama_kategori, slug, deskripsi };
}

export async function createKategori(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const payload = validateKategori(formData);

    const { error } = await supabase.from("berita_kategori").insert(payload);

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Slug kategori sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/kategori");
    revalidatePath("/admin/berita");
    return { success: true, message: "Kategori berita berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE KATEGORI:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan kategori.",
    };
  }
}

export async function updateKategori(id: number, formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const payload = validateKategori(formData);

    const { error } = await supabase
      .from("berita_kategori")
      .update(payload)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Slug kategori sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/kategori");
    revalidatePath("/admin/berita");
    return { success: true, message: "Kategori berita berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE KATEGORI:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui kategori.",
    };
  }
}

export async function deleteKategori(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { error } = await supabase.from("berita_kategori").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/admin/kategori");
    revalidatePath("/admin/berita");
    return { success: true, message: "Kategori berita berhasil dihapus." };
  } catch (error) {
    console.error("DELETE KATEGORI:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus kategori.",
    };
  }
}
