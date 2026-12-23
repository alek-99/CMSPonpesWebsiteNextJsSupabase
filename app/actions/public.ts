"use server";

import { createAdminClient } from "@/lib/supabase/service";
import { periodeAktif } from "@/lib/public/util";

export type Hasil = { error?: string; sukses?: string; nama?: string; status?: string; alasan?: string | null };

const BUCKET = "mansyaul-huda-private";
const teks = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 2000);
const hp = (v: string) => v.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");

// Cek isi file (magic bytes), bukan hanya ekstensi
async function cekFile(f: FormDataEntryValue | null) {
  if (!(f instanceof File) || !f.size || f.size > 2 * 1024 * 1024) return null;
  const b = new Uint8Array(await f.slice(0, 4).arrayBuffer());
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  if (h === "25504446") return { file: f, mime: "application/pdf", ext: "pdf" };
  if (h.startsWith("ffd8ff")) return { file: f, mime: "image/jpeg", ext: "jpg" };
  if (h === "89504e47") return { file: f, mime: "image/png", ext: "png" };
  return null;
}

export async function daftarPsb(_: Hasil, form: FormData): Promise<Hasil> {
  if (teks(form, "website")) return { error: "Pendaftaran ditolak." };
  const periode = await periodeAktif();
  if (!periode) return { error: "Pendaftaran sedang ditutup." };

  const kolom = ["nama_lengkap", "tempat_lahir", "tanggal_lahir", "alamat", "asal_sekolah",
    "nama_ayah", "nama_ibu", "alamat_wali", "no_hp_wali"];
  const data = Object.fromEntries(kolom.map((k) => [k, teks(form, k)]));
  if (Object.values(data).some((v) => !v)) return { error: "Lengkapi semua data." };
  data.no_hp_wali = hp(data.no_hp_wali);
  if (!/^62\d{8,13}$/.test(data.no_hp_wali)) return { error: "Nomor HP wali tidak valid." };
  if (form.get("persetujuan") !== "on") return { error: "Persetujuan wali wajib dicentang." };

  const akta = await cekFile(form.get("akta_kelahiran"));
  const kk = await cekFile(form.get("kartu_keluarga"));
  if (!akta || !kk) return { error: "Akta dan KK harus PDF/JPG/PNG, maksimal 2 MB." };

  const db = createAdminClient();
  const { data: p, error } = await db.from("psb_pendaftar")
    .insert({ ...data, periode_id: periode.id, persetujuan_pada: new Date().toISOString(), versi_persetujuan: "v1" })
    .select("id, nomor_pendaftaran").single();
  if (error || !p) return { error: "Gagal menyimpan data. Coba lagi." };

  const terunggah: string[] = [];
  try {
    for (const [jenis, d] of [["akta_kelahiran", akta], ["kartu_keluarga", kk]] as const) {
      const key = `pendaftaran/${p.id}/${jenis}/${crypto.randomUUID()}.${d.ext}`;
      const up = await db.storage.from(BUCKET).upload(key, d.file, { contentType: d.mime });
      if (up.error) throw up.error;
      terunggah.push(key);
      const dok = await db.from("psb_dokumen").insert({
        pendaftar_id: p.id, jenis_dokumen: jenis, nama_file_asli: d.file.name,
        object_key: key, mime_type: d.mime, ukuran_file: d.file.size,
      });
      if (dok.error) throw dok.error;
    }
  } catch {
    if (terunggah.length) await db.storage.from(BUCKET).remove(terunggah);
    await db.from("psb_pendaftar").delete().eq("id", p.id);
    return { error: "Gagal mengunggah dokumen. Coba lagi." };
  }
  await db.from("psb_riwayat_status").insert({ pendaftar_id: p.id, status_baru: "menunggu" });
  return { sukses: p.nomor_pendaftaran };
}

export async function cekStatus(_: Hasil, form: FormData): Promise<Hasil> {
  const { data } = await createAdminClient().from("psb_pendaftar")
    .select("nama_lengkap, status, alasan_penolakan")
    .eq("nomor_pendaftaran", teks(form, "nomor").toUpperCase())
    .eq("no_hp_wali", hp(teks(form, "no_hp")))
    .maybeSingle();
  if (!data) return { error: "Data tidak ditemukan. Periksa nomor pendaftaran dan nomor HP." };
  return { nama: data.nama_lengkap, status: data.status,
    alasan: data.status === "ditolak" ? data.alasan_penolakan : null };
}

export async function kirimPesan(_: Hasil, form: FormData): Promise<Hasil> {
  if (teks(form, "website")) return { error: "Pesan ditolak." };
  const [nama, subjek, pesan] = ["nama", "subjek", "pesan"].map((k) => teks(form, k));
  if (!nama || !subjek || !pesan) return { error: "Nama, subjek, dan pesan wajib diisi." };
  const { error } = await createAdminClient().from("kontak_pesan").insert({
    nama, subjek, pesan, email: teks(form, "email") || null, no_hp: teks(form, "no_hp") || null,
  });
  return error ? { error: "Pesan gagal dikirim." } : { sukses: "Pesan terkirim. Terima kasih." };
}
