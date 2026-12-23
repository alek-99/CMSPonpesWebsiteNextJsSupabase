import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import TagManager, { type TagWithCount } from "@/components/admin/tag/tag-manager";

export const metadata = {
  title: "Tag Berita | Admin Mansyaul Huda",
};

export default async function TagPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: tags, error }, { data: relasi }] = await Promise.all([
    supabase.from("berita_tag").select("*").order("id", { ascending: false }),
    supabase.from("berita_tag_relasi").select("tag_id"),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat tag berita</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  const countMap = new Map<number, number>();
  for (const row of relasi ?? []) {
    countMap.set(row.tag_id, (countMap.get(row.tag_id) ?? 0) + 1);
  }

  const data: TagWithCount[] = (tags ?? []).map((t) => ({
    ...t,
    berita_count: countMap.get(t.id) ?? 0,
  }));

  return <TagManager initialData={data} />;
}
