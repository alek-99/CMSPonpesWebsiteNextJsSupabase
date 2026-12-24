import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "https://mansyaulhuda.sch.id";

  return raw.replace(/\/+$/, "");
}

export const SITE_NAME = "Pondok Pesantren Salafi Mansyaul Huda";
export const DEFAULT_TITLE = `${SITE_NAME} — Pendidikan Islam Salafi, Ilmu & Adab`;
export const DEFAULT_DESCRIPTION =
  "Website resmi Pondok Pesantren Salafi Mansyaul Huda. Informasi profil pesantren, penerimaan santri baru (PSB) online, berita kegiatan, galeri, dan layanan kontak.";
export const DEFAULT_OG_IMAGE = "/images/poto-bersama.png";

/**
 * Mengambil pengaturan website tanpa cookies() agar metadata dapat di-prerender
 * langsung ke dalam <head> untuk bot WhatsApp, Facebook, Telegram, dan Google.
 */
export async function getPengaturanStatic(): Promise<Record<string, string>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return {};

  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("pengaturan_website")
      .select("kunci, nilai");

    if (error) return {};
    return Object.fromEntries((data ?? []).map((r) => [r.kunci, r.nilai ?? ""]));
  } catch {
    return {};
  }
}

export function getPublicImageUrl(objectKey: string | null | undefined): string | null {
  if (!objectKey) return null;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  return `${baseUrl}/storage/v1/object/public/mansyaul-huda-public/${objectKey}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  siteName = SITE_NAME,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  siteName?: string;
}): Metadata {
  const ogImage = image || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: path,
      siteName,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
