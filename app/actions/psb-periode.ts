"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/admin/format";

const PERIODE_STATUS = ["draft", "dibuka", "ditutup"] as const;
export type PeriodeStatus = (typeof PERIODE_STATUS)[number];

export interface PsbPeriode {
  id: number;
  nama_periode: string;
  tahun_ajaran: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  deskripsi: string | null;
  persyaratan: string | null;
  status: PeriodeStatus;
  dibuat_oleh: string | null;
  dibuat_pada: string;
  diperbarui_pada: string;
  pendaftar_count?: number;
}

function validatePeriode(formData: FormData) {
  const nama_periode = String(formData.get("nama_periode") ?? "").trim();
  const tahun_ajaran = String(formData.get("tahun_ajaran") ?? "").trim();
  const tanggal_mulai = String(formData.get("tanggal_mulai") ?? "").trim();
  const tanggal_selesai = String(formData.get("tanggal_selesai") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;
  const persyaratan = String(formData.get("persyaratan") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "draft");

  if (!nama_periode || nama_periode.length > 150) {
    throw new Error("Nama periode wajib diisi (maksimal 150 karakter).");
  }
  if (!tahun_ajaran || tahun_ajaran.length > 50) {
    throw new Error("Tahun ajaran wajib diisi.");
  }
  if (!tanggal_mulai || !tanggal_selesai) {
    throw new Error("Tanggal mulai dan tanggal selesai wajib diisi.");
  }
  if (tanggal_selesai < tanggal_mulai) {
    throw new Error("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
  }
  if (!PERIODE_STATUS.includes(status as PeriodeStatus)) {
    throw new Error("Status periode tidak valid.");
  }

  return {
    nama_periode,
    tahun_ajaran,
    tanggal_mulai,
    tanggal_selesai,
    deskripsi,
    persyaratan,
    status: status as PeriodeStatus,
  };
}

export async function createPeriode(formData: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const payload = validatePeriode(formData);

    const { error } = await supabase.from("psb_periode").insert({
      ...payload,
      dibuat_oleh: admin.id,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Hanya boleh ada satu periode PSB yang berstatus dibuka.",
        };
      }
      throw error;
    }

    revalidatePath("/admin/psb/periode");
    revalidatePath("/admin/psb/pendaftar");
    revalidatePath("/");
    return { success: true, message: "Periode PSB berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE PERIODE:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menambahkan periode PSB.",
    };
  }
}

export async function updatePeriode(id: number, formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const payload = validatePeriode(formData);

    const { error } = await supabase
      .from("psb_periode")
      .update(payload)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Hanya boleh ada satu periode PSB yang berstatus dibuka.",
        };
      }
      throw error;
    }

    revalidatePath("/admin/psb/periode");
    revalidatePath("/admin/psb/pendaftar");
    revalidatePath("/");
    return { success: true, message: "Periode PSB berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE PERIODE:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui periode PSB.",
    };
  }
}

export async function deletePeriode(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { error } = await supabase.from("psb_periode").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") {
        return {
          success: false,
          message: "Periode tidak dapat dihapus karena sudah memiliki data pendaftar.",
        };
      }
      throw error;
    }

    revalidatePath("/admin/psb/periode");
    revalidatePath("/admin/psb/pendaftar");
    return { success: true, message: "Periode PSB berhasil dihapus." };
  } catch (error) {
    console.error("DELETE PERIODE:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus periode PSB.",
    };
  }
}
