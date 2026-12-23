"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { slugify, type ActionResult } from "@/lib/admin/format";

export interface BeritaTag {
  id: number;
  nama_tag: string;
  slug: string;
}

function validateTag(formData: FormData) {
  const nama_tag = String(formData.get("nama_tag") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();

  if (!nama_tag || nama_tag.length > 80) {
    throw new Error("Nama tag wajib diisi (maksimal 80 karakter).");
  }

  const slug = slugify(rawSlug || nama_tag);
  if (!slug) {
    throw new Error("Slug tag tidak valid.");
  }

  return { nama_tag, slug };
}

export async function createTag(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const payload = validateTag(formData);

    const { error } = await supabase.from("berita_tag").insert(payload);

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Slug tag sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/tag");
    revalidatePath("/admin/berita");
    return { success: true, message: "Tag berita berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE TAG:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan tag.",
    };
  }
}

export async function updateTag(id: number, formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const payload = validateTag(formData);

    const { error } = await supabase.from("berita_tag").update(payload).eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Slug tag sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/tag");
    revalidatePath("/admin/berita");
    return { success: true, message: "Tag berita berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE TAG:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui tag.",
    };
  }
}

export async function deleteTag(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { error } = await supabase.from("berita_tag").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/admin/tag");
    revalidatePath("/admin/berita");
    return { success: true, message: "Tag berita berhasil dihapus." };
  } catch (error) {
    console.error("DELETE TAG:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus tag.",
    };
  }
}
