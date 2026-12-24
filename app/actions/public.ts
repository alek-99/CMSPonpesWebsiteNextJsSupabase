
"use server";

import { createAdminClient } from "@/lib/supabase/service";
import { periodeAktif } from "@/lib/public/util";
import { kirimWhatsAppAdmin } from "@/lib/fonnte";

export type Hasil = {
  error?: string;
  sukses?: string;
  nama?: string;
  status?: string;
  alasan?: string | null;
};

const BUCKET = "mansyaul-huda-private";
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const teks = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim().slice(0, 2000);

const hp = (value: string) => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
};

type DokumenValid = {
  file: File;
  mime: "application/pdf" | "image/jpeg" | "image/png";
  ext: "pdf" | "jpg" | "png";
};

async function cekFile(
  value: FormDataEntryValue | null,
  label: string
): Promise<DokumenValid> {
  if (!(value instanceof File) || value.size === 0) {
    throw new Error(`${label} wajib diunggah.`);
  }

  if (value.size > MAX_FILE_SIZE) {
    throw new Error(`${label} maksimal berukuran 2 MB.`);
  }

  const nama = value.name.trim();
  const ext = nama.split(".").pop()?.toLowerCase();

  if (!ext || !["pdf", "jpg", "jpeg", "png"].includes(ext)) {
    throw new Error(`${label} harus berformat PDF, JPG, atau PNG.`);
  }

  // Validasi signature file.
  const bytes = new Uint8Array(
    await value.slice(0, 8).arrayBuffer()
  );

  const isPdf =
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d;

  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  if (ext === "pdf" && isPdf) {
    return {
      file: value,
      mime: "application/pdf",
      ext: "pdf",
    };
  }

  if ((ext === "jpg" || ext === "jpeg") && isJpeg) {
    return {
      file: value,
      mime: "image/jpeg",
      ext: "jpg",
    };
  }

  if (ext === "png" && isPng) {
    return {
      file: value,
      mime: "image/png",
      ext: "png",
    };
  }

  throw new Error(
    `${label} tidak sesuai dengan format file. Pastikan file bukan sekadar diubah nama ekstensinya.`
  );
}

function validasiData(form: FormData) {
  const kolom = [
    "nama_lengkap",
    "tempat_lahir",
    "tanggal_lahir",
    "alamat",
    "asal_sekolah",
    "nama_ayah",
    "nama_ibu",
    "alamat_wali",
    "no_hp_wali",
  ] as const;

  const data = Object.fromEntries(
    kolom.map((key) => [key, teks(form, key)])
  ) as Record<(typeof kolom)[number], string>;

  if (Object.values(data).some((value) => !value)) {
    throw new Error("Lengkapi seluruh data pendaftaran.");
  }

  data.no_hp_wali = hp(data.no_hp_wali);

  if (!/^62\d{8,13}$/.test(data.no_hp_wali)) {
    throw new Error("Nomor HP wali tidak valid.");
  }

  if (form.get("persetujuan") !== "on") {
    throw new Error("Persetujuan wali wajib dicentang.");
  }

  return data;
}

// =====================================================
// PENDAFTARAN SANTRI BARU
// =====================================================

export async function daftarPsb(
  _: Hasil,
  form: FormData
): Promise<Hasil> {
  let pendaftarId: number | null = null;
  const terunggah: string[] = [];

  try {
    // Honeypot anti-spam.
    if (teks(form, "website")) {
      return { error: "Pendaftaran ditolak." };
    }

    const periode = await periodeAktif();

    if (!periode) {
      return { error: "Pendaftaran sedang ditutup." };
    }

    const data = validasiData(form);

    // Validasi dokumen sebelum insert database.
    const akta = await cekFile(
      form.get("akta_kelahiran"),
      "Akta Kelahiran"
    );

    const kk = await cekFile(
      form.get("kartu_keluarga"),
      "Kartu Keluarga"
    );

    const db = createAdminClient();

    // Simpan data pendaftar.
    const { data: pendaftar, error: insertError } = await db
      .from("psb_pendaftar")
      .insert({
        ...data,
        periode_id: periode.id,
        persetujuan_pada: new Date().toISOString(),
        versi_persetujuan: "v1",
      })
      .select("id, nomor_pendaftaran")
      .single();

    if (insertError || !pendaftar) {
      console.error("INSERT PENDAFTAR PSB:", insertError);
      throw new Error(
        "Gagal menyimpan data pendaftaran. Silakan coba lagi."
      );
    }

    pendaftarId = pendaftar.id;

    // Upload dokumen.
    const dokumen = [
      { jenis: "akta_kelahiran", data: akta },
      { jenis: "kartu_keluarga", data: kk },
    ] as const;

    for (const item of dokumen) {
      const key = [
        "pendaftaran",
        pendaftar.id,
        item.jenis,
        `${crypto.randomUUID()}.${item.data.ext}`,
      ].join("/");

      const { error: uploadError } = await db.storage
        .from(BUCKET)
        .upload(key, item.data.file, {
          contentType: item.data.mime,
          upsert: false,
        });

      if (uploadError) {
        console.error("UPLOAD DOKUMEN PSB:", uploadError);
        throw new Error("Gagal mengunggah dokumen.");
      }

      terunggah.push(key);

      const { error: dokumenError } = await db
        .from("psb_dokumen")
        .insert({
          pendaftar_id: pendaftar.id,
          jenis_dokumen: item.jenis,
          nama_file_asli: item.data.file.name,
          object_key: key,
          mime_type: item.data.mime,
          ukuran_file: item.data.file.size,
          status_verifikasi: "menunggu",
        });

      if (dokumenError) {
        console.error("INSERT DOKUMEN PSB:", dokumenError);
        throw new Error("Gagal menyimpan data dokumen.");
      }
    }

    // Catat riwayat status.
    const { error: riwayatError } = await db
      .from("psb_riwayat_status")
      .insert({
        pendaftar_id: pendaftar.id,
        status_sebelumnya: null,
        status_baru: "menunggu",
        keterangan: "Pendaftaran berhasil dikirim.",
      });

    if (riwayatError) {
      console.error("RIWAYAT STATUS PSB:", riwayatError);
    }

    // =================================================
    // NOTIFIKASI WHATSAPP ADMIN MELALUI FONNTE
    // =================================================

    try {
      const tanggal = new Intl.DateTimeFormat("id-ID", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: "Asia/Jakarta",
      }).format(new Date());

      const pesan = [
        "🔔 *PENDAFTARAN SANTRI BARU*",
        "",
        "Assalamu'alaikum Wr. Wb.",
        "",
        "Ada pendaftaran santri baru yang berhasil masuk ke sistem PSB.",
        "",
        "📋 *INFORMASI PENDAFTAR*",
        `• Nomor Pendaftaran: ${pendaftar.nomor_pendaftaran}`,
        `• Nama Lengkap: ${data.nama_lengkap}`,
        `• Tempat Lahir: ${data.tempat_lahir}`,
        `• Tanggal Lahir: ${data.tanggal_lahir}`,
        `• Alamat: ${data.alamat}`,
        `• Asal Sekolah: ${data.asal_sekolah}`,
        "",
        "👨‍👩‍👦 *INFORMASI WALI*",
        `• Nama Ayah: ${data.nama_ayah}`,
        `• Nama Ibu: ${data.nama_ibu}`,
        `• No. HP Wali: ${data.no_hp_wali}`,
        `• Alamat Wali: ${data.alamat_wali}`,
        "",
        "📎 *KELENGKAPAN DOKUMEN*",
        "✓ Akta Kelahiran: Berhasil diunggah",
        "✓ Kartu Keluarga: Berhasil diunggah",
        "",
        "📌 *STATUS PENDAFTARAN*",
        "Menunggu verifikasi admin.",
        "",
        `🕒 Waktu Pendaftaran: ${tanggal}`,
        "",
        "Silakan buka dashboard admin PSB untuk memeriksa data dan dokumen pendaftar.",
        "",
        "Pesan otomatis dari Sistem Informasi PSB.",
      ].join("\n");

      await kirimWhatsAppAdmin(pesan);

      console.info(
        "NOTIFIKASI WHATSAPP PSB BERHASIL:",
        pendaftar.nomor_pendaftaran
      );
    } catch (waError) {
      // WhatsApp gagal tidak membatalkan pendaftaran.
      console.error(
        "NOTIFIKASI WHATSAPP PSB GAGAL:",
        waError
      );
    }

    return {
      sukses: pendaftar.nomor_pendaftaran,
    };
  } catch (error) {
    console.error("DAFTAR PSB:", error);

    // Bersihkan objek storage jika proses upload gagal.
    if (terunggah.length > 0) {
      try {
        const db = createAdminClient();

        const { error: removeError } = await db.storage
          .from(BUCKET)
          .remove(terunggah);

        if (removeError) {
          console.error("CLEANUP STORAGE PSB:", removeError);
        }
      } catch (cleanupError) {
        console.error("CLEANUP STORAGE PSB:", cleanupError);
      }
    }

    // Hapus pendaftar dan dokumen terkait.
    if (pendaftarId !== null) {
      try {
        const db = createAdminClient();

        const { error: deleteError } = await db
          .from("psb_pendaftar")
          .delete()
          .eq("id", pendaftarId);

        if (deleteError) {
          console.error("CLEANUP PENDAFTAR PSB:", deleteError);
        }
      } catch (cleanupError) {
        console.error("CLEANUP PENDAFTAR PSB:", cleanupError);
      }
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Pendaftaran gagal diproses. Silakan coba lagi.",
    };
  }
}

// =====================================================
// CEK STATUS PENDAFTARAN
// =====================================================

export async function cekStatus(
  _: Hasil,
  form: FormData
): Promise<Hasil> {
  try {
    const nomor = teks(form, "nomor").toUpperCase();
    const nomorHp = hp(teks(form, "no_hp"));

    if (!nomor || !nomorHp) {
      return {
        error: "Nomor pendaftaran dan nomor HP wajib diisi.",
      };
    }

    const { data, error } = await createAdminClient()
      .from("psb_pendaftar")
      .select("nama_lengkap, status, alasan_penolakan")
      .eq("nomor_pendaftaran", nomor)
      .eq("no_hp_wali", nomorHp)
      .maybeSingle();

    if (error) {
      console.error("CEK STATUS PSB:", error);

      return {
        error: "Gagal memeriksa status pendaftaran.",
      };
    }

    if (!data) {
      return {
        error:
          "Data tidak ditemukan. Periksa nomor pendaftaran dan nomor HP.",
      };
    }

    return {
      nama: data.nama_lengkap,
      status: data.status,
      alasan:
        data.status === "ditolak"
          ? data.alasan_penolakan
          : null,
    };
  } catch (error) {
    console.error("CEK STATUS PSB:", error);

    return {
      error: "Terjadi kesalahan saat memeriksa status.",
    };
  }
}

// =====================================================
// KIRIM PESAN KONTAK
// =====================================================

export async function kirimPesan(
  _: Hasil,
  form: FormData
): Promise<Hasil> {
  try {
    if (teks(form, "website")) {
      return { error: "Pesan ditolak." };
    }

    const [nama, subjek, pesan] = [
      "nama",
      "subjek",
      "pesan",
    ].map((key) => teks(form, key));

    if (!nama || !subjek || !pesan) {
      return {
        error: "Nama, subjek, dan pesan wajib diisi.",
      };
    }

    const { error } = await createAdminClient()
      .from("kontak_pesan")
      .insert({
        nama,
        subjek,
        pesan,
        email: teks(form, "email") || null,
        no_hp: teks(form, "no_hp") || null,
      });

    if (error) {
      console.error("KIRIM PESAN:", error);

      return {
        error: "Pesan gagal dikirim.",
      };
    }

    return {
      sukses: "Pesan terkirim. Terima kasih.",
    };
  } catch (error) {
    console.error("KIRIM PESAN:", error);

    return {
      error: "Terjadi kesalahan saat mengirim pesan.",
    };
  }
}
