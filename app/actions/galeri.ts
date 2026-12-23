"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { slugify, type ActionResult } from "@/lib/admin/format";
import { removePublicFiles, uploadPublicImage } from "@/lib/admin/storage";

const GALERI_STATUS = ["draft", "terbit"] as const;
export type GaleriStatus = (typeof GALERI_STATUS)[number];

export interface GaleriAlbum {
  id: number;
  judul: string;
  slug: string;
  deskripsi: string | null;
  cover_key: string | null;
  tanggal_kegiatan: string | null;
  status: GaleriStatus;
  dibuat_oleh: string | null;
  dibuat_pada: string;
  diperbarui_pada: string;
  foto_count?: number;
}

export interface GaleriFoto {
  id: number;
  album_id: number;
  judul: string | null;
  deskripsi: string | null;
  object_key: string;
  alt_text: string | null;
  urutan: number;
  status: GaleriStatus;
  dibuat_pada: string;
}

function parseAlbumForm(formData: FormData) {
  const judul = String(formData.get("judul") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;
  const tanggal_kegiatan = String(formData.get("tanggal_kegiatan") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "draft");
  const cover = formData.get("cover");

  if (!judul || judul.length > 200) {
    throw new Error("Judul album wajib diisi (maksimal 200 karakter).");
  }

  const slug = slugify(rawSlug || judul);
  if (!slug) {
    throw new Error("Slug album tidak valid.");
  }

  if (!GALERI_STATUS.includes(status as GaleriStatus)) {
    throw new Error("Status album tidak valid.");
  }

  return {
    fields: {
      judul,
      slug,
      deskripsi,
      tanggal_kegiatan,
      status: status as GaleriStatus,
    },
    cover: cover instanceof File ? cover : null,
  };
}

export async function createAlbum(formData: FormData): Promise<ActionResult> {
  let uploadedCover: string | null = null;
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const { fields, cover } = parseAlbumForm(formData);

    uploadedCover = await uploadPublicImage(supabase, cover, "galeri/cover");

    const { error } = await supabase.from("galeri_album").insert({
      ...fields,
      cover_key: uploadedCover,
      dibuat_oleh: admin.id,
    });

    if (error) {
      await removePublicFiles(supabase, [uploadedCover]);
      if (error.code === "23505") {
        return { success: false, message: "Slug album sudah digunakan." };
      }
      throw error;
    }

    revalidatePath("/admin/galeri");
    revalidatePath("/");
    return { success: true, message: "Album galeri berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE ALBUM:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan album.",
    };
  }
}

export async function updateAlbum(id: number, formData: FormData): Promise<ActionResult> {
  let uploadedCover: string | null = null;
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { fields, cover } = parseAlbumForm(formData);

    const { data: existing, error: findError } = await supabase
      .from("galeri_album")
      .select("id, cover_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Album tidak ditemukan.");
    }

    uploadedCover = await uploadPublicImage(supabase, cover, "galeri/cover");

    const { error } = await supabase
      .from("galeri_album")
      .update({
        ...fields,
        ...(uploadedCover ? { cover_key: uploadedCover } : {}),
      })
      .eq("id", id);

    if (error) {
      await removePublicFiles(supabase, [uploadedCover]);
      if (error.code === "23505") {
        return { success: false, message: "Slug album sudah digunakan." };
      }
      throw error;
    }

    if (uploadedCover && existing.cover_key) {
      await removePublicFiles(supabase, [existing.cover_key]);
    }

    revalidatePath("/admin/galeri");
    revalidatePath(`/admin/galeri/${id}`);
    revalidatePath("/");
    return { success: true, message: "Album galeri berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE ALBUM:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui album.",
    };
  }
}

export async function deleteAlbum(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const [{ data: existing, error: findError }, { data: fotos }] = await Promise.all([
      supabase.from("galeri_album").select("id, cover_key").eq("id", id).single(),
      supabase.from("galeri_foto").select("object_key").eq("album_id", id),
    ]);

    if (findError || !existing) {
      throw new Error("Album tidak ditemukan.");
    }

    const { error } = await supabase.from("galeri_album").delete().eq("id", id);
    if (error) throw error;

    const keysToRemove = [
      existing.cover_key,
      ...(fotos ?? []).map((f) => f.object_key),
    ];
    await removePublicFiles(supabase, keysToRemove);

    revalidatePath("/admin/galeri");
    revalidatePath("/");
    return { success: true, message: "Album beserta seluruh fotonya berhasil dihapus." };
  } catch (error) {
    console.error("DELETE ALBUM:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus album.",
    };
  }
}

// ======================================================
// GALERI FOTO
// ======================================================

export async function createFoto(albumId: number, formData: FormData): Promise<ActionResult> {
  let uploadedKey: string | null = null;
  try {
    await requireAdmin();
    const supabase = await createClient();

    const judul = String(formData.get("judul") ?? "").trim() || null;
    const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;
    const alt_text = String(formData.get("alt_text") ?? "").trim() || null;
    const urutan = Number(formData.get("urutan") ?? 0) || 0;
    const status = String(formData.get("status") ?? "terbit");
    const file = formData.get("foto");

    if (!GALERI_STATUS.includes(status as GaleriStatus)) {
      throw new Error("Status foto tidak valid.");
    }

    if (!(file instanceof File) || file.size === 0) {
      throw new Error("File foto wajib dipilih.");
    }

    uploadedKey = await uploadPublicImage(supabase, file, `galeri/foto/${albumId}`);
    if (!uploadedKey) {
      throw new Error("Gagal mengunggah foto.");
    }

    const { error } = await supabase.from("galeri_foto").insert({
      album_id: albumId,
      judul,
      deskripsi,
      object_key: uploadedKey,
      alt_text,
      urutan,
      status: status as GaleriStatus,
    });

    if (error) {
      await removePublicFiles(supabase, [uploadedKey]);
      throw error;
    }

    revalidatePath(`/admin/galeri/${albumId}`);
    revalidatePath("/admin/galeri");
    revalidatePath("/");
    return { success: true, message: "Foto berhasil ditambahkan ke album." };
  } catch (error) {
    console.error("CREATE FOTO:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan foto.",
    };
  }
}

export async function updateFoto(
  id: number,
  albumId: number,
  formData: FormData
): Promise<ActionResult> {
  let uploadedKey: string | null = null;
  try {
    await requireAdmin();
    const supabase = await createClient();

    const judul = String(formData.get("judul") ?? "").trim() || null;
    const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;
    const alt_text = String(formData.get("alt_text") ?? "").trim() || null;
    const urutan = Number(formData.get("urutan") ?? 0) || 0;
    const status = String(formData.get("status") ?? "terbit");
    const file = formData.get("foto");

    if (!GALERI_STATUS.includes(status as GaleriStatus)) {
      throw new Error("Status foto tidak valid.");
    }

    const { data: existing, error: findError } = await supabase
      .from("galeri_foto")
      .select("id, object_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Foto tidak ditemukan.");
    }

    if (file instanceof File && file.size > 0) {
      uploadedKey = await uploadPublicImage(supabase, file, `galeri/foto/${albumId}`);
    }

    const { error } = await supabase
      .from("galeri_foto")
      .update({
        judul,
        deskripsi,
        alt_text,
        urutan,
        status: status as GaleriStatus,
        ...(uploadedKey ? { object_key: uploadedKey } : {}),
      })
      .eq("id", id);

    if (error) {
      await removePublicFiles(supabase, [uploadedKey]);
      throw error;
    }

    if (uploadedKey && existing.object_key) {
      await removePublicFiles(supabase, [existing.object_key]);
    }

    revalidatePath(`/admin/galeri/${albumId}`);
    revalidatePath("/admin/galeri");
    revalidatePath("/");
    return { success: true, message: "Data foto berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE FOTO:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui foto.",
    };
  }
}

export async function deleteFoto(id: number, albumId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: existing, error: findError } = await supabase
      .from("galeri_foto")
      .select("id, object_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Foto tidak ditemukan.");
    }

    const { error } = await supabase.from("galeri_foto").delete().eq("id", id);
    if (error) throw error;

    await removePublicFiles(supabase, [existing.object_key]);

    revalidatePath(`/admin/galeri/${albumId}`);
    revalidatePath("/admin/galeri");
    revalidatePath("/");
    return { success: true, message: "Foto berhasil dihapus." };
  } catch (error) {
    console.error("DELETE FOTO:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus foto.",
    };
  }
}
