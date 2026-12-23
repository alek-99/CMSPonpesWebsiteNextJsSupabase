"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/admin/format";
import { removePublicFiles, uploadPublicImage } from "@/lib/admin/storage";

export interface PengaturanItem {
  id: number;
  kunci: string;
  nilai: string | null;
  tipe: string;
  diperbarui_oleh: string | null;
  diperbarui_pada: string;
}

const STANDARD_KEYS = [
  { kunci: "nama_pondok", tipe: "text" },
  { kunci: "deskripsi_singkat", tipe: "textarea" },
  { kunci: "alamat", tipe: "textarea" },
  { kunci: "nomor_whatsapp", tipe: "text" },
  { kunci: "email_kontak", tipe: "email" },
  { kunci: "link_instagram", tipe: "url" },
  { kunci: "link_facebook", tipe: "url" },
  { kunci: "link_youtube", tipe: "url" },
  { kunci: "maps_embed_url", tipe: "url" },
  { kunci: "footer_text", tipe: "text" },
  { kunci: "seo_title", tipe: "text" },
  { kunci: "seo_description", tipe: "textarea" },
] as const;

export async function savePengaturanUmum(formData: FormData): Promise<ActionResult> {
  const uploadedKeys: string[] = [];
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const rows: {
      kunci: string;
      nilai: string | null;
      tipe: string;
      diperbarui_oleh: string;
      diperbarui_pada: string;
    }[] = [];

    const now = new Date().toISOString();

    for (const item of STANDARD_KEYS) {
      const val = String(formData.get(item.kunci) ?? "").trim() || null;
      rows.push({
        kunci: item.kunci,
        nilai: val,
        tipe: item.tipe,
        diperbarui_oleh: admin.id,
        diperbarui_pada: now,
      });
    }

    const logoFile = formData.get("logo_file");
    const faviconFile = formData.get("favicon_file");

    const { data: existingImages } = await supabase
      .from("pengaturan_website")
      .select("kunci, nilai")
      .in("kunci", ["logo_key", "favicon_key"]);

    const oldMap = new Map<string, string | null>();
    for (const row of existingImages ?? []) {
      oldMap.set(row.kunci, row.nilai);
    }

    const toRemoveOld: (string | null)[] = [];

    if (logoFile instanceof File && logoFile.size > 0) {
      const key = await uploadPublicImage(supabase, logoFile, "pengaturan");
      if (key) {
        uploadedKeys.push(key);
        rows.push({
          kunci: "logo_key",
          nilai: key,
          tipe: "image",
          diperbarui_oleh: admin.id,
          diperbarui_pada: now,
        });
        toRemoveOld.push(oldMap.get("logo_key") ?? null);
      }
    }

    if (faviconFile instanceof File && faviconFile.size > 0) {
      const key = await uploadPublicImage(supabase, faviconFile, "pengaturan");
      if (key) {
        uploadedKeys.push(key);
        rows.push({
          kunci: "favicon_key",
          nilai: key,
          tipe: "image",
          diperbarui_oleh: admin.id,
          diperbarui_pada: now,
        });
        toRemoveOld.push(oldMap.get("favicon_key") ?? null);
      }
    }

    const { error } = await supabase
      .from("pengaturan_website")
      .upsert(rows, { onConflict: "kunci" });

    if (error) {
      await removePublicFiles(supabase, uploadedKeys);
      throw error;
    }

    await removePublicFiles(supabase, toRemoveOld);

    revalidatePath("/admin/pengaturan");
    revalidatePath("/");
    return { success: true, message: "Pengaturan website berhasil disimpan." };
  } catch (error) {
    console.error("SAVE PENGATURAN UMUM:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menyimpan pengaturan.",
    };
  }
}

export async function createPengaturan(formData: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const kunci = String(formData.get("kunci") ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_");
    const nilai = String(formData.get("nilai") ?? "").trim() || null;
    const tipe = String(formData.get("tipe") ?? "text").trim() || "text";

    if (!kunci) {
      throw new Error("Kunci pengaturan wajib diisi.");
    }

    const { error } = await supabase.from("pengaturan_website").insert({
      kunci,
      nilai,
      tipe,
      diperbarui_oleh: admin.id,
      diperbarui_pada: new Date().toISOString(),
    });

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Kunci pengaturan sudah ada." };
      }
      throw error;
    }

    revalidatePath("/admin/pengaturan");
    revalidatePath("/");
    return { success: true, message: "Pengaturan berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE PENGATURAN:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan pengaturan.",
    };
  }
}

export async function updatePengaturan(
  id: number,
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const kunci = String(formData.get("kunci") ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_");
    const nilai = String(formData.get("nilai") ?? "").trim() || null;
    const tipe = String(formData.get("tipe") ?? "text").trim() || "text";

    if (!kunci) {
      throw new Error("Kunci pengaturan wajib diisi.");
    }

    const { error } = await supabase
      .from("pengaturan_website")
      .update({
        kunci,
        nilai,
        tipe,
        diperbarui_oleh: admin.id,
        diperbarui_pada: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Kunci pengaturan sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/pengaturan");
    revalidatePath("/");
    return { success: true, message: "Pengaturan berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE PENGATURAN:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui pengaturan.",
    };
  }
}

export async function deletePengaturan(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: existing } = await supabase
      .from("pengaturan_website")
      .select("kunci, nilai, tipe")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase
      .from("pengaturan_website")
      .delete()
      .eq("id", id);
    if (error) throw error;

    if (existing?.tipe === "image" && existing.nilai) {
      await removePublicFiles(supabase, [existing.nilai]);
    }

    revalidatePath("/admin/pengaturan");
    revalidatePath("/");
    return { success: true, message: "Pengaturan berhasil dihapus." };
  } catch (error) {
    console.error("DELETE PENGATURAN:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus pengaturan.",
    };
  }
}
