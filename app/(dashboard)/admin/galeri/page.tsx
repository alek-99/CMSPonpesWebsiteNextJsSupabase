import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import AlbumManager from "@/components/admin/galeri/album-manager";
import type { GaleriAlbum } from "@/app/actions/galeri";

export const metadata = {
  title: "Galeri Album | Admin Mansyaul Huda",
};

export default async function GaleriPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: albums, error }, { data: fotos }] = await Promise.all([
    supabase.from("galeri_album").select("*").order("dibuat_pada", { ascending: false }),
    supabase.from("galeri_foto").select("album_id"),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat galeri album</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  const countMap = new Map<number, number>();
  for (const f of fotos ?? []) {
    countMap.set(f.album_id, (countMap.get(f.album_id) ?? 0) + 1);
  }

  const initialData: GaleriAlbum[] = (albums ?? []).map((a) => ({
    ...a,
    foto_count: countMap.get(a.id) ?? 0,
  }));

  return <AlbumManager initialData={initialData} />;
}
