"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/admin/format";
import {
  createPrivateSignedUrl,
  removePrivateFiles,
  uploadPrivateDocument,
} from "@/lib/admin/storage";

const PENDAFTAR_STATUS = [
  "menunggu",
  "diverifikasi",
  "diterima",
  "ditolak",
  "daftar_ulang",
] as const;
export type PendaftarStatus = (typeof PENDAFTAR_STATUS)[number];

const JENIS_DOKUMEN = ["akta_kelahiran", "kartu_keluarga"] as const;
export type JenisDokumen = (typeof JENIS_DOKUMEN)[number];

const VERIFIKASI_STATUS = ["menunggu", "valid", "tidak_valid"] as const;
export type VerifikasiStatus = (typeof VERIFIKASI_STATUS)[number];

export interface PsbPendaftar {
  id: number;
  periode_id: number;
  nomor_pendaftaran: string;
  nama_lengkap: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  alamat: string;
  asal_sekolah: string;
  nama_ayah: string;
  nama_ibu: string;
  alamat_wali: string;
  no_hp_wali: string;
  persetujuan_pada: string | null;
  versi_persetujuan: string | null;
  status: PendaftarStatus;
  catatan_admin: string | null;
  alasan_penolakan: string | null;
  tanggal_daftar: string;
  diverifikasi_oleh: string | null;
  diverifikasi_pada: string | null;
  dibuat_pada: string;
  diperbarui_pada: string;
}

export interface PsbDokumen {
  id: number;
  pendaftar_id: number;
  jenis_dokumen: JenisDokumen;
  nama_file_asli: string;
  object_key: string;
  mime_type: string;
  ukuran_file: number;
  status_verifikasi: VerifikasiStatus;
  catatan_verifikasi: string | null;
  diverifikasi_oleh: string | null;
  diverifikasi_pada: string | null;
  dibuat_pada: string;
}

export interface PsbRiwayatStatus {
  id: number;
  pendaftar_id: number;
  status_sebelumnya: string | null;
  status_baru: PendaftarStatus;
  keterangan: string | null;
  diubah_oleh: string | null;
  dibuat_pada: string;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62")) return `0${digits.slice(2)}`;
  if (digits.startsWith("8")) return `0${digits}`;
  return digits;
}

function validatePendaftarForm(formData: FormData) {
  const periode_id = Number(formData.get("periode_id"));
  const nama_lengkap = String(formData.get("nama_lengkap") ?? "").trim();
  const tempat_lahir = String(formData.get("tempat_lahir") ?? "").trim();
  const tanggal_lahir = String(formData.get("tanggal_lahir") ?? "").trim();
  const alamat = String(formData.get("alamat") ?? "").trim();
  const asal_sekolah = String(formData.get("asal_sekolah") ?? "").trim();
  const nama_ayah = String(formData.get("nama_ayah") ?? "").trim();
  const nama_ibu = String(formData.get("nama_ibu") ?? "").trim();
  const alamat_wali = String(formData.get("alamat_wali") ?? "").trim();
  const no_hp_wali = normalizePhone(
    String(formData.get("no_hp_wali") ?? "").trim(),
  );
  const status = String(formData.get("status") ?? "menunggu");
  const catatan_admin =
    String(formData.get("catatan_admin") ?? "").trim() || null;
  const alasan_penolakan =
    String(formData.get("alasan_penolakan") ?? "").trim() || null;

  if (!Number.isInteger(periode_id) || periode_id <= 0) {
    throw new Error("Periode PSB wajib dipilih.");
  }
  if (
    !nama_lengkap ||
    !tempat_lahir ||
    !tanggal_lahir ||
    !alamat ||
    !asal_sekolah
  ) {
    throw new Error("Seluruh data calon santri wajib diisi.");
  }
  if (!nama_ayah || !nama_ibu || !alamat_wali || !no_hp_wali) {
    throw new Error("Seluruh data wali dan nomor HP wajib diisi.");
  }
  if (!PENDAFTAR_STATUS.includes(status as PendaftarStatus)) {
    throw new Error("Status pendaftar tidak valid.");
  }
  if (status === "ditolak" && !alasan_penolakan) {
    throw new Error("Alasan penolakan wajib diisi jika status ditolak.");
  }

  return {
    periode_id,
    nama_lengkap,
    tempat_lahir,
    tanggal_lahir,
    alamat,
    asal_sekolah,
    nama_ayah,
    nama_ibu,
    alamat_wali,
    no_hp_wali,
    status: status as PendaftarStatus,
    catatan_admin,
    alasan_penolakan,
  };
}

export async function createPendaftar(
  formData: FormData,
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const payload = validatePendaftarForm(formData);

    const { data: inserted, error } = await supabase
      .from("psb_pendaftar")
      .insert({
        ...payload,
        persetujuan_pada: new Date().toISOString(),
        versi_persetujuan: "admin-input-v1",
        ...(payload.status !== "menunggu"
          ? {
              diverifikasi_oleh: admin.id,
              diverifikasi_pada: new Date().toISOString(),
            }
          : {}),
      })
      .select("id, status")
      .single();

    if (error || !inserted) {
      throw error ?? new Error("Gagal menambahkan pendaftar.");
    }

    await supabase.from("psb_riwayat_status").insert({
      pendaftar_id: inserted.id,
      status_sebelumnya: null,
      status_baru: inserted.status,
      keterangan: "Data pendaftar dibuat oleh admin.",
      diubah_oleh: admin.id,
    });

    revalidatePath("/admin/psb/pendaftar");
    revalidatePath("/admin/psb/periode");
    return { success: true, message: "Data pendaftar berhasil ditambahkan." };
  } catch (error) {
    console.error("CREATE PENDAFTAR:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menambahkan pendaftar.",
    };
  }
}

export async function updatePendaftar(
  id: number,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();
    const payload = validatePendaftarForm(formData);

    const { data: existing, error: findError } = await supabase
      .from("psb_pendaftar")
      .select("id, status")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Data pendaftar tidak ditemukan.");
    }

    const statusChanged = existing.status !== payload.status;

    const { error } = await supabase
      .from("psb_pendaftar")
      .update({
        ...payload,
        ...(statusChanged
          ? {
              diverifikasi_oleh: admin.id,
              diverifikasi_pada: new Date().toISOString(),
            }
          : {}),
      })
      .eq("id", id);

    if (error) throw error;

    if (statusChanged) {
      await supabase.from("psb_riwayat_status").insert({
        pendaftar_id: id,
        status_sebelumnya: existing.status,
        status_baru: payload.status,
        keterangan:
          payload.alasan_penolakan ||
          payload.catatan_admin ||
          `Status diubah menjadi ${payload.status}.`,
        diubah_oleh: admin.id,
      });
    }

    revalidatePath("/admin/psb/pendaftar");
    revalidatePath(`/admin/psb/pendaftar/${id}`);
    return { success: true, message: "Data pendaftar berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE PENDAFTAR:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal memperbarui pendaftar.",
    };
  }
}

export async function updateStatusPendaftar(
  id: number,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const status = String(formData.get("status") ?? "");
    const catatan_admin =
      String(formData.get("catatan_admin") ?? "").trim() || null;
    const alasan_penolakan =
      String(formData.get("alasan_penolakan") ?? "").trim() || null;

    if (!PENDAFTAR_STATUS.includes(status as PendaftarStatus)) {
      throw new Error("Status tidak valid.");
    }
    if (status === "ditolak" && !alasan_penolakan) {
      throw new Error("Alasan penolakan wajib diisi saat menolak pendaftar.");
    }

    const { data: existing, error: findError } = await supabase
      .from("psb_pendaftar")
      .select("id, status")
      .eq("id", id)
      .single();

    if (findError || !existing) {
      throw new Error("Pendaftar tidak ditemukan.");
    }

    const { error } = await supabase
      .from("psb_pendaftar")
      .update({
        status: status as PendaftarStatus,
        catatan_admin,
        alasan_penolakan,
        diverifikasi_oleh: admin.id,
        diverifikasi_pada: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) throw error;

    await supabase.from("psb_riwayat_status").insert({
      pendaftar_id: id,
      status_sebelumnya: existing.status,
      status_baru: status as PendaftarStatus,
      keterangan:
        alasan_penolakan || catatan_admin || `Status diperbarui ke ${status}.`,
      diubah_oleh: admin.id,
    });

    revalidatePath("/admin/psb/pendaftar");
    revalidatePath(`/admin/psb/pendaftar/${id}`);
    return { success: true, message: "Status pendaftar berhasil diperbarui." };
  } catch (error) {
    console.error("UPDATE STATUS PENDAFTAR:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal memperbarui status.",
    };
  }
}

export async function deletePendaftar(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: docs } = await supabase
      .from("psb_dokumen")
      .select("object_key")
      .eq("pendaftar_id", id);

    const { error } = await supabase
      .from("psb_pendaftar")
      .delete()
      .eq("id", id);
    if (error) throw error;

    await removePrivateFiles(
      supabase,
      (docs ?? []).map((d) => d.object_key),
    );

    revalidatePath("/admin/psb/pendaftar");
    revalidatePath("/admin/psb/dokumen");
    revalidatePath("/admin/psb/periode");
    return {
      success: true,
      message: "Data pendaftar dan dokumennya berhasil dihapus.",
    };
  } catch (error) {
    console.error("DELETE PENDAFTAR:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menghapus pendaftar.",
    };
  }
}

// ======================================================
// PSB DOKUMEN (PRIVATE BUCKET)
// ======================================================

export async function upsertDokumenPsb(
  pendaftarId: number,
  formData: FormData,
): Promise<ActionResult> {
  let uploadedKey: string | null = null;
  try {
    await requireAdmin();
    const supabase = await createClient();

    const jenis_dokumen = String(formData.get("jenis_dokumen") ?? "");
    const file = formData.get("file");

    if (!JENIS_DOKUMEN.includes(jenis_dokumen as JenisDokumen)) {
      throw new Error("Jenis dokumen tidak valid.");
    }
    if (!(file instanceof File) || file.size === 0) {
      throw new Error("File dokumen wajib dipilih.");
    }

    const { data: existing } = await supabase
      .from("psb_dokumen")
      .select("id, object_key")
      .eq("pendaftar_id", pendaftarId)
      .eq("jenis_dokumen", jenis_dokumen)
      .maybeSingle();

    const uploaded = await uploadPrivateDocument(
      supabase,
      file,
      `pendaftaran/${pendaftarId}/${jenis_dokumen}`,
    );
    uploadedKey = uploaded.objectKey;

    if (existing) {
      const { error } = await supabase
        .from("psb_dokumen")
        .update({
          nama_file_asli: uploaded.originalName,
          object_key: uploaded.objectKey,
          mime_type: uploaded.mimeType,
          ukuran_file: uploaded.size,
          status_verifikasi: "menunggu",
          catatan_verifikasi: null,
          diverifikasi_oleh: null,
          diverifikasi_pada: null,
        })
        .eq("id", existing.id);

      if (error) {
        await removePrivateFiles(supabase, [uploadedKey]);
        throw error;
      }

      await removePrivateFiles(supabase, [existing.object_key]);
    } else {
      const { error } = await supabase.from("psb_dokumen").insert({
        pendaftar_id: pendaftarId,
        jenis_dokumen: jenis_dokumen as JenisDokumen,
        nama_file_asli: uploaded.originalName,
        object_key: uploaded.objectKey,
        mime_type: uploaded.mimeType,
        ukuran_file: uploaded.size,
        status_verifikasi: "menunggu",
      });

      if (error) {
        await removePrivateFiles(supabase, [uploadedKey]);
        throw error;
      }
    }

    revalidatePath(`/admin/psb/pendaftar/${pendaftarId}`);
    revalidatePath("/admin/psb/dokumen");
    return { success: true, message: "Dokumen PSB berhasil diunggah." };
  } catch (error) {
    console.error("UPSERT DOKUMEN PSB:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal mengunggah dokumen.",
    };
  }
}

export async function verifikasiDokumenPsb(
  dokumenId: number,
  formData: FormData,
): Promise<ActionResult> {
  try {
    // ==========================================
    // 1. AUTHENTICATION
    // ==========================================

    const admin = await requireAdmin();

    const supabase = await createClient();

    // ==========================================
    // 2. VALIDASI ID
    // ==========================================

    if (!Number.isSafeInteger(dokumenId) || dokumenId <= 0) {
      throw new Error("ID dokumen tidak valid.");
    }

    // ==========================================
    // 3. VALIDASI FORM
    // ==========================================

    const status_verifikasi = String(
      formData.get("status_verifikasi") ?? "",
    ).trim();

    const catatan_verifikasi =
      String(formData.get("catatan_verifikasi") ?? "").trim() || null;

    if (!VERIFIKASI_STATUS.includes(status_verifikasi as VerifikasiStatus)) {
      throw new Error("Status verifikasi dokumen tidak valid.");
    }

    if (status_verifikasi === "tidak_valid" && !catatan_verifikasi) {
      throw new Error("Alasan penolakan dokumen wajib diisi.");
    }

    if (catatan_verifikasi && catatan_verifikasi.length > 1000) {
      throw new Error("Catatan verifikasi maksimal 1000 karakter.");
    }

    // ==========================================
    // 4. CEK DOKUMEN
    // ==========================================

    const { data: doc, error: findError } = await supabase
      .from("psb_dokumen")
      .select("id, pendaftar_id, status_verifikasi")
      .eq("id", dokumenId)
      .maybeSingle();

    if (findError) {
      console.error("FIND DOKUMEN:", findError);
      throw new Error("Gagal mengambil data dokumen.");
    }

    if (!doc) {
      throw new Error("Dokumen tidak ditemukan.");
    }

    // ==========================================
    // 5. UPDATE DOKUMEN
    // ==========================================

    const now = new Date().toISOString();

    const payload = {
      status_verifikasi: status_verifikasi as VerifikasiStatus,

      catatan_verifikasi:
        status_verifikasi === "tidak_valid" ? catatan_verifikasi : null,

      diverifikasi_oleh: status_verifikasi === "menunggu" ? null : admin.id,

      diverifikasi_pada: status_verifikasi === "menunggu" ? null : now,
    };

    const { data: updated, error: updateError } = await supabase
      .from("psb_dokumen")
      .update(payload)
      .eq("id", dokumenId)
      .select("id, status_verifikasi")
      .single();

    if (updateError || !updated) {
      console.error("UPDATE DOKUMEN:", updateError);

      throw new Error(
        updateError?.message || "Gagal memperbarui status dokumen.",
      );
    }

    // ==========================================
    // 6. REFRESH CACHE
    // ==========================================

    revalidatePath(`/admin/psb/pendaftar/${doc.pendaftar_id}`);

    revalidatePath("/admin/psb/dokumen");

    // ==========================================
    // 7. RESPONSE
    // ==========================================

    return {
      success: true,
      message:
        status_verifikasi === "valid"
          ? "Dokumen berhasil diverifikasi dan dinyatakan valid."
          : status_verifikasi === "tidak_valid"
            ? "Dokumen berhasil ditolak."
            : "Status dokumen berhasil dikembalikan ke menunggu.",
    };
  } catch (error) {
    console.error("VERIFIKASI DOKUMEN PSB:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memverifikasi dokumen.",
    };
  }
}

export async function deleteDokumenPsb(
  dokumenId: number,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: existing, error: findError } = await supabase
      .from("psb_dokumen")
      .select("id, pendaftar_id, object_key")
      .eq("id", dokumenId)
      .single();

    if (findError || !existing) {
      throw new Error("Dokumen tidak ditemukan.");
    }

    const { error } = await supabase
      .from("psb_dokumen")
      .delete()
      .eq("id", dokumenId);
    if (error) throw error;

    await removePrivateFiles(supabase, [existing.object_key]);

    revalidatePath(`/admin/psb/pendaftar/${existing.pendaftar_id}`);
    revalidatePath("/admin/psb/dokumen");
    return { success: true, message: "Dokumen berhasil dihapus." };
  } catch (error) {
    console.error("DELETE DOKUMEN:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menghapus dokumen.",
    };
  }
}

export async function getDokumenSignedUrl(
  dokumenId: number,
): Promise<ActionResult<{ url: string }>> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: doc, error } = await supabase
      .from("psb_dokumen")
      .select("object_key")
      .eq("id", dokumenId)
      .single();

    if (error || !doc) {
      throw new Error("Dokumen tidak ditemukan.");
    }

    const url = await createPrivateSignedUrl(supabase, doc.object_key, 120);
    return { success: true, message: "OK", data: { url } };
  } catch (error) {
    console.error("SIGNED URL DOKUMEN:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal membuka dokumen.",
    };
  }
}
