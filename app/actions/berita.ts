"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { slugify, type ActionResult } from "@/lib/admin/format";
import { removePublicFiles, uploadPublicImage } from "@/lib/admin/storage";

const BERITA_STATUS = ["draft", "terbit", "arsip"] as const;
export type BeritaStatus = (typeof BERITA_STATUS)[number];

export interface BeritaItem {
  id: number;
  kategori_id: number | null;
  judul: string;
  slug: string;
  ringkasan: string;
  konten: string;
  gambar_utama_key: string | null;
  gambar_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  focus_keyword: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_key: string | null;
  status: BeritaStatus;
  unggulan: boolean;
  jumlah_dilihat: number;
  penulis_id: string | null;
  diterbitkan_pada: string | null;
  dibuat_pada: string;
  diperbarui_pada: string;
  tag_ids?: number[];
}

function parseBeritaForm(formData: FormData) {
  const judul = String(formData.get("judul") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const kategoriRaw = String(formData.get("kategori_id") ?? "").trim();
  const ringkasan = String(formData.get("ringkasan") ?? "").trim();
  const konten = String(formData.get("konten") ?? "").trim();
  const gambar_alt = String(formData.get("gambar_alt") ?? "").trim() || null;

  const meta_title = String(formData.get("meta_title") ?? "").trim() || null;
  const meta_description = String(formData.get("meta_description") ?? "").trim() || null;
  const focus_keyword = String(formData.get("focus_keyword") ?? "").trim() || null;
  const canonical_url = String(formData.get("canonical_url") ?? "").trim() || null;
  const og_title = String(formData.get("og_title") ?? "").trim() || null;
  const og_description = String(formData.get("og_description") ?? "").trim() || null;

  const status = String(formData.get("status") ?? "draft");
  const unggulan = formData.get("unggulan") === "true";
  const diterbitkanRaw = String(formData.get("diterbitkan_pada") ?? "").trim();

  const tagIdsRaw = String(formData.get("tag_ids") ?? "");
  const tagIds = tagIdsRaw
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);

  const gambarUtama = formData.get("gambar_utama");
  const ogImage = formData.get("og_image");

  if (!judul || judul.length > 250) {
    throw new Error("Judul berita wajib diisi (maksimal 250 karakter).");
  }

  const slug = slugify(rawSlug || judul);
  if (!slug) {
    throw new Error("Slug berita tidak valid.");
  }

  if (!ringkasan) {
    throw new Error("Ringkasan berita wajib diisi.");
  }

  if (!konten) {
    throw new Error("Konten berita wajib diisi.");
  }

  if (!BERITA_STATUS.includes(status as BeritaStatus)) {
    throw new Error("Status berita tidak valid.");
  }

  const kategori_id = kategoriRaw ? Number(kategoriRaw) : null;
  if (kategori_id !== null && (!Number.isInteger(kategori_id) || kategori_id <= 0)) {
    throw new Error("Kategori tidak valid.");
  }

  const diterbitkan_pada = diterbitkanRaw
    ? new Date(diterbitkanRaw).toISOString()
    : status === "terbit"
      ? new Date().toISOString()
      : null;

  return {
    fields: {
      kategori_id,
      judul,
      slug,
      ringkasan,
      konten,
      gambar_alt,
      meta_title,
      meta_description,
      focus_keyword,
      canonical_url,
      og_title,
      og_description,
      status: status as BeritaStatus,
      unggulan,
      diterbitkan_pada,
    },
    tagIds: Array.from(new Set(tagIds)),
    gambarUtama: gambarUtama instanceof File ? gambarUtama : null,
    ogImage: ogImage instanceof File ? ogImage : null,
  };
}

async function syncBeritaTags(
  supabase: Awaited<ReturnType<typeof createClient>>,
  beritaId: number,
  tagIds: number[]
) {
  const { error: deleteError } = await supabase
    .from("berita_tag_relasi")
    .delete()
    .eq("berita_id", beritaId);

  if (deleteError) throw deleteError;

  if (tagIds.length > 0) {
    const rows = tagIds.map((tag_id) => ({ berita_id: beritaId, tag_id }));
    const { error: insertError } = await supabase
      .from("berita_tag_relasi")
      .insert(rows);

    if (insertError) throw insertError;
  }
}

export async function createBerita(formData: FormData): Promise<ActionResult> {
  let uploadedUtama: string | null = null;
  let uploadedOg: string | null = null;

  try {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const { fields, tagIds, gambarUtama, ogImage } = parseBeritaForm(formData);

    uploadedUtama = await uploadPublicImage(supabase, gambarUtama, "berita/utama");
    uploadedOg = await uploadPublicImage(supabase, ogImage, "berita/og");

    const { data: inserted, error } = await supabase
      .from("berita")
      .insert({
        ...fields,
        gambar_utama_key: uploadedUtama,
        og_image_key: uploadedOg,
        penulis_id: admin.id,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      await removePublicFiles(supabase, [uploadedUtama, uploadedOg]);
      if (error?.code === "23505") {
        return { success: false, message: "Slug berita sudah digunakan." };
      }
      throw error ?? new Error("Gagal menyimpan berita.");
    }

    await syncBeritaTags(supabase, inserted.id, tagIds);

    revalidatePath("/admin/berita");
    revalidatePath("/admin/tag");
    revalidatePath("/");

    return { success: true, message: "Berita berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE BERITA:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan berita.",
    };
  }
}

export async function updateBerita(id: number, formData: FormData): Promise<ActionResult> {
  let uploadedUtama: string | null = null;
  let uploadedOg: string | null = null;

  try {
    await requireAdmin();
    const supabase = await createClient();
    const { fields, tagIds, gambarUtama, ogImage } = parseBeritaForm(formData);

    const { data: existing, error: findError } = await supabase
      .from("berita")
      .select("id, gambar_utama_key, og_image_key, diterbitkan_pada")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Berita tidak ditemukan.");
    }

    uploadedUtama = await uploadPublicImage(supabase, gambarUtama, "berita/utama");
    uploadedOg = await uploadPublicImage(supabase, ogImage, "berita/og");

    const diterbitkan_pada =
      fields.diterbitkan_pada ?? existing.diterbitkan_pada ?? null;

    const { error } = await supabase
      .from("berita")
      .update({
        ...fields,
        diterbitkan_pada,
        ...(uploadedUtama ? { gambar_utama_key: uploadedUtama } : {}),
        ...(uploadedOg ? { og_image_key: uploadedOg } : {}),
      })
      .eq("id", id);

    if (error) {
      await removePublicFiles(supabase, [uploadedUtama, uploadedOg]);
      if (error.code === "23505") {
        return { success: false, message: "Slug berita sudah digunakan." };
      }
      throw error;
    }

    await syncBeritaTags(supabase, id, tagIds);

    const toRemove: (string | null)[] = [];
    if (uploadedUtama && existing.gambar_utama_key) toRemove.push(existing.gambar_utama_key);
    if (uploadedOg && existing.og_image_key) toRemove.push(existing.og_image_key);
    await removePublicFiles(supabase, toRemove);

    revalidatePath("/admin/berita");
    revalidatePath("/admin/tag");
    revalidatePath("/");

    return { success: true, message: "Berita berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE BERITA:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui berita.",
    };
  }
}

export async function deleteBerita(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: existing, error: findError } = await supabase
      .from("berita")
      .select("id, gambar_utama_key, og_image_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Berita tidak ditemukan.");
    }

    const { error } = await supabase.from("berita").delete().eq("id", id);
    if (error) throw error;

    await removePublicFiles(supabase, [
      existing.gambar_utama_key,
      existing.og_image_key,
    ]);

    revalidatePath("/admin/berita");
    revalidatePath("/admin/tag");
    revalidatePath("/");

    return { success: true, message: "Berita berhasil dihapus." };
  } catch (error) {
    console.error("DELETE BERITA:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus berita.",
    };
  }
}
