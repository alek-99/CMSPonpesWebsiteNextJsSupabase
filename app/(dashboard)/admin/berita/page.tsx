import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import BeritaManager from "@/components/admin/berita/berita-manager";
import type { BeritaItem } from "@/app/actions/berita";
import type { BeritaKategori } from "@/app/actions/berita-kategori";
import type { BeritaTag } from "@/app/actions/berita-tag";

export const metadata = {
  title: "Berita & Artikel | Admin Mansyaul Huda",
};

export default async function BeritaPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { data: beritaRows, error: beritaError },
    { data: kategoriRows },
    { data: tagRows },
    { data: relasiRows },
  ] = await Promise.all([
    supabase.from("berita").select("*").order("dibuat_pada", { ascending: false }),
    supabase.from("berita_kategori").select("*").order("nama_kategori", { ascending: true }),
    supabase.from("berita_tag").select("*").order("nama_tag", { ascending: true }),
    supabase.from("berita_tag_relasi").select("berita_id, tag_id"),
  ]);

  if (beritaError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat berita</h2>
        <p className="mt-2 text-sm text-gray-600">{beritaError.message}</p>
      </div>
    );
  }

  const tagMap = new Map<number, number[]>();
  for (const r of relasiRows ?? []) {
    const arr = tagMap.get(r.berita_id) ?? [];
    arr.push(r.tag_id);
    tagMap.set(r.berita_id, arr);
  }

  const initialData: BeritaItem[] = (beritaRows ?? []).map((b) => ({
    ...b,
    tag_ids: tagMap.get(b.id) ?? [],
  }));

  return (
    <BeritaManager
      initialData={initialData}
      categories={(kategoriRows ?? []) as BeritaKategori[]}
      tags={(tagRows ?? []) as BeritaTag[]}
    />
  );
}
