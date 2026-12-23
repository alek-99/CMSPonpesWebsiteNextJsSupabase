import "server-only";

import { createClient } from "@/lib/supabase/server";

export const PUBLIC_BUCKET = "mansyaul-huda-public";
export const PRIVATE_BUCKET = "mansyaul-huda-private";
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const DOC_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;

export function getPublicFileUrl(objectKey: string | null): string | null {
  if (!objectKey) return null;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  return `${baseUrl}/storage/v1/object/public/${PUBLIC_BUCKET}/${objectKey}`;
}

function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "application/pdf":
      return "pdf";
    default:
      return "bin";
  }
}

export async function uploadPublicImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File | null | undefined,
  folder: string
): Promise<string | null> {
  if (!file || file.size === 0) return null;

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  if (!IMAGE_MIME_TYPES.includes(file.type as (typeof IMAGE_MIME_TYPES)[number])) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }

  const ext = getExtensionFromMime(file.type);
  const objectKey = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(PUBLIC_BUCKET)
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

export async function removePublicFiles(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectKeys: (string | null | undefined)[]
) {
  const validKeys = objectKeys.filter((k): k is string => Boolean(k));
  if (validKeys.length === 0) return;

  const { error } = await supabase.storage.from(PUBLIC_BUCKET).remove(validKeys);
  if (error) {
    console.error("Gagal menghapus file publik:", error.message);
  }
}

export async function uploadPrivateDocument(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File,
  folder: string
): Promise<{ objectKey: string; mimeType: string; size: number; originalName: string }> {
  if (!file || file.size === 0) {
    throw new Error("File dokumen wajib dipilih.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran dokumen maksimal 5 MB.");
  }

  if (!DOC_MIME_TYPES.includes(file.type as (typeof DOC_MIME_TYPES)[number])) {
    throw new Error("Format dokumen harus PDF, JPG, atau PNG.");
  }

  const ext = getExtensionFromMime(file.type);
  const objectKey = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(PRIVATE_BUCKET)
    .upload(objectKey, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah dokumen: ${error.message}`);
  }

  return {
    objectKey,
    mimeType: file.type,
    size: file.size,
    originalName: file.name || `dokumen.${ext}`,
  };
}

export async function removePrivateFiles(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectKeys: (string | null | undefined)[]
) {
  const validKeys = objectKeys.filter((k): k is string => Boolean(k));
  if (validKeys.length === 0) return;

  const { error } = await supabase.storage.from(PRIVATE_BUCKET).remove(validKeys);
  if (error) {
    console.error("Gagal menghapus file privat:", error.message);
  }
}

export async function createPrivateSignedUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectKey: string,
  expiresInSeconds = 120
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(PRIVATE_BUCKET)
    .createSignedUrl(objectKey, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Gagal membuat tautan dokumen.");
  }

  return data.signedUrl;
}
