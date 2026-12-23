import { notFound } from "next/navigation";
import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";

export default async function Album({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await createClient();
  const { data: a } = await s.from("galeri_album").select("*").eq("slug", slug).eq("status", "terbit").maybeSingle();
  if (!a) notFound();
  const { data } = await s.from("galeri_foto").select("*").eq("album_id", a.id).eq("status", "terbit").order("urutan");
  const foto = await Promise.all((data ?? []).map(async (f) => ({ ...f, url: (await urlGambar(f.object_key))! })));
  return (
    <Halaman judul={a.judul}>
      <p className="mb-6">{a.deskripsi}</p>
      {foto.length === 0 && <p>Belum ada foto di album ini.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {foto.map((f) => <img key={f.id} src={f.url} alt={f.alt_text ?? f.judul ?? ""} className="aspect-square w-full rounded object-cover" />)}
      </div>
    </Halaman>
  );
}
