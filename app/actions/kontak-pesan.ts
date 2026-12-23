"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/admin/format";

const PESAN_STATUS = ["baru", "dibaca", "dibalas", "arsip"] as const;
export type PesanStatus = (typeof PESAN_STATUS)[number];

export interface KontakPesan {
  id: number;
  nama: string;
  email: string | null;
  no_hp: string | null;
  subjek: string;
  pesan: string;
  status: PesanStatus;
  dibuat_pada: string;
}

export async function updateStatusPesan(
  id: number,
  status: PesanStatus
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    if (!PESAN_STATUS.includes(status)) {
      throw new Error("Status pesan tidak valid.");
    }

    const { error } = await supabase
      .from("kontak_pesan")
      .update({ status })
      .eq("id", id);

    if (error) throw error;

    revalidatePath("/admin/pesan");
    return { success: true, message: "Status pesan berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE PESAN:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui status pesan.",
    };
  }
}

export async function deletePesan(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { error } = await supabase.from("kontak_pesan").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/admin/pesan");
    return { success: true, message: "Pesan kontak berhasil dihapus." };
  } catch (error) {
    console.error("DELETE PESAN:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Gagal menghapus pesan.",
    };
  }
}
