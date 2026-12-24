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
export const DEFAULT_DESCRIPTION =
  "Website resmi Pondok Pesantren Salafi Mansyaul Huda. Informasi profil pesantren, penerimaan santri baru (PSB) online, berita kegiatan, galeri, dan layanan kontak.";
