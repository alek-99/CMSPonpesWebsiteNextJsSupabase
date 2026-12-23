import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import FotoManager from "@/components/admin/galeri/foto-manager";
import type { GaleriAlbum, GaleriFoto } from "@/app/actions/galeri";

export const metadata = {
  title: "Kelola Foto Galeri | Admin Mansyaul Huda",
};

export default async function GaleriAlbumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const albumId = Number(id);

  if (!Number.isInteger(albumId) || albumId <= 0) {
    notFound();
  }

  const supabase = await createClient();
  const [{ data: album, error: albumError }, { data: fotos, error: fotoError }] =
    await Promise.all([
      supabase.from("galeri_album").select("*").eq("id", albumId).single(),
      supabase
        .from("galeri_foto")
        .select("*")
        .eq("album_id", albumId)
        .order("urutan", { ascending: true })
        .order("id", { ascending: false }),
    ]);

  if (albumError || !album) {
    notFound();
  }

  if (fotoError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat foto album</h2>
        <p className="mt-2 text-sm text-gray-600">{fotoError.message}</p>
      </div>
    );
  }

  return (
    <FotoManager
      album={album as GaleriAlbum}
      initialFotos={(fotos ?? []) as GaleriFoto[]}
    />
  );
}
