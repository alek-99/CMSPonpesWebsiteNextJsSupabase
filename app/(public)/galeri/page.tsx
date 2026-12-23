import Link from "next/link";
import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";

export default async function Galeri() {
  const s = await createClient();
  const { data } = await s.from("galeri_album").select("*").eq("status", "terbit")
    .order("tanggal_kegiatan", { ascending: false });
  const album = await Promise.all((data ?? []).map(async (a) => ({ ...a, cover: await urlGambar(a.cover_key) })));
  return (
    <Halaman judul="Galeri">
      {album.length === 0 && <p>Belum ada album.</p>}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {album.map((a) => (
          <li key={a.id}>
            <Link href={`/galeri/${a.slug}`}>
              <div className="aspect-[4/3] overflow-hidden rounded bg-[#E3EBE6]">
                {a.cover && <img src={a.cover} alt={a.judul} className="h-full w-full object-cover" />}
              </div>
              <h2 className="mt-2 text-lg font-bold">{a.judul}</h2>
            </Link>
          </li>
        ))}
      </ul>
    </Halaman>
  );
}
