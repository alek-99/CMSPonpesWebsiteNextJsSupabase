
"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

const BUCKET = "mansyaul-huda-public";

const JENIS_PROFIL = [
  "sejarah",
  "visi",
  "misi",
  "sambutan",
  "identitas",
] as const;

export type JenisProfil = (typeof JENIS_PROFIL)[number];

export interface ProfilPonpes {
  id: number;
  jenis: JenisProfil;
  judul: string;
  konten: string;
  gambar_key: string | null;
  diperbarui_oleh: string | null;
  diperbarui_pada: string;
}

export interface ActionResult {
  success: boolean;
  message: string;
}

function validateProfil(formData: FormData) {
  const jenis = String(formData.get("jenis") ?? "");
  const judul = String(formData.get("judul") ?? "").trim();
  const konten = String(formData.get("konten") ?? "").trim();
  const gambar = formData.get("gambar");

  if (!JENIS_PROFIL.includes(jenis as JenisProfil)) {
    throw new Error("Jenis profil tidak valid.");
  }

  if (!judul || judul.length > 200) {
    throw new Error("Judul wajib diisi dan maksimal 200 karakter.");
  }

  if (!konten) {
    throw new Error("Konten profil wajib diisi.");
  }

  if (!(gambar instanceof File)) {
    throw new Error("Format gambar tidak valid.");
  }

  if (gambar.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  if (
    gambar.size > 0 &&
    !["image/jpeg", "image/png", "image/webp"].includes(gambar.type)
  ) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }

  return {
    jenis: jenis as JenisProfil,
    judul,
    konten,
    gambar,
  };
}

async function uploadGambar(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File
): Promise<string | null> {
  if (!file || file.size === 0) return null;

  const extension = file.type === "image/jpeg"
    ? "jpg"
    : file.type === "image/png"
      ? "png"
      : "webp";

  const objectKey = `profil/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(objectKey, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  return objectKey;
}

async function hapusGambar(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectKey: string | null
) {
  if (!objectKey) return;

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([objectKey]);

  if (error) {
    console.error("Gagal menghapus gambar:", error.message);
  }
}

// ======================================================
// CREATE PROFIL
// ======================================================

export async function createProfil(
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const { jenis, judul, konten, gambar } =
      validateProfil(formData);

    const gambarKey = await uploadGambar(supabase, gambar);

    const { error } = await supabase
      .from("profil_ponpes")
      .insert({
        jenis,
        judul,
        konten,
        gambar_key: gambarKey,
        diperbarui_oleh: admin.id,
      });

    if (error) {
      await hapusGambar(supabase, gambarKey);

      if (error.code === "23505") {
        return {
          success: false,
          message: "Profil dengan jenis tersebut sudah tersedia.",
        };
      }

      throw error;
    }

    revalidatePath("/admin/profil");
    revalidatePath("/");

    return {
      success: true,
      message: "Profil pondok berhasil ditambahkan.",
    };
  } catch (error) {
    console.error("CREATE PROFIL:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal menambahkan profil.",
    };
  }
}

// ======================================================
// UPDATE PROFIL
// ======================================================

export async function updateProfil(
  id: number,
  formData: FormData
): Promise<ActionResult> {
  let uploadedKey: string | null = null;

  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const { jenis, judul, konten, gambar } =
      validateProfil(formData);

    const { data: existing, error: findError } = await supabase
      .from("profil_ponpes")
      .select("id, gambar_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Data profil tidak ditemukan.");
    }

    uploadedKey = await uploadGambar(supabase, gambar);

    const { error } = await supabase
      .from("profil_ponpes")
      .update({
        jenis,
        judul,
        konten,
        ...(uploadedKey ? { gambar_key: uploadedKey } : {}),
        diperbarui_oleh: admin.id,
      })
      .eq("id", id);

    if (error) {
      await hapusGambar(supabase, uploadedKey);

      if (error.code === "23505") {
        return {
          success: false,
          message: "Jenis profil tersebut sudah digunakan.",
        };
      }

      throw error;
    }

    if (uploadedKey && existing.gambar_key) {
      await hapusGambar(supabase, existing.gambar_key);
    }

    revalidatePath("/admin/profil");
    revalidatePath("/");

    return {
      success: true,
      message: "Profil pondok berhasil diperbarui.",
    };
  } catch (error) {
    console.error("UPDATE PROFIL:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal memperbarui profil.",
    };
  }
}

// ======================================================
// DELETE PROFIL
// ======================================================

export async function deleteProfil(
  id: number
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const supabase = await createClient();

    const { data: existing, error: findError } = await supabase
      .from("profil_ponpes")
      .select("id, gambar_key")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Data profil tidak ditemukan.");
    }

    const { error } = await supabase
      .from("profil_ponpes")
      .delete()
      .eq("id", id);

    if (error) throw error;

    await hapusGambar(supabase, existing.gambar_key);

    revalidatePath("/admin/profil");
    revalidatePath("/");

    return {
      success: true,
      message: "Profil pondok berhasil dihapus.",
    };
  } catch (error) {
    console.error("DELETE PROFIL:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal menghapus profil.",
    };
  }
}
