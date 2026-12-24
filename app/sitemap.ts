import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/profil`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/psb`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/psb/daftar`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/psb/cek-status`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/berita`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/galeri`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/kontak`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return staticRoutes;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    const [{ data: beritaList }, { data: albumList }] = await Promise.all([
      supabase
        .from("berita")
        .select("slug, diperbarui_pada, diterbitkan_pada")
        .eq("status", "terbit")
        .order("diterbitkan_pada", { ascending: false }),
      supabase
        .from("galeri_album")
        .select("slug, diperbarui_pada, dibuat_pada")
        .eq("status", "terbit")
        .order("dibuat_pada", { ascending: false }),
    ]);

    const beritaRoutes: MetadataRoute.Sitemap = (beritaList ?? []).map((b) => ({
      url: `${baseUrl}/berita/${b.slug}`,
      lastModified: b.diperbarui_pada || b.diterbitkan_pada || new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const galeriRoutes: MetadataRoute.Sitemap = (albumList ?? []).map((a) => ({
      url: `${baseUrl}/galeri/${a.slug}`,
      lastModified: a.diperbarui_pada || a.dibuat_pada || new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...beritaRoutes, ...galeriRoutes];
  } catch (error) {
    console.error("SITEMAP GENERATION:", error);
    return staticRoutes;
  }
}
