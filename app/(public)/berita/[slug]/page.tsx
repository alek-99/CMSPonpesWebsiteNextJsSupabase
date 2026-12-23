import { notFound } from "next/navigation";
import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";

type Props = { params: Promise<{ slug: string }> };

async function ambil(slug: string) {
  const s = await createClient();
  const { data } = await s.from("berita").select("*").eq("slug", slug).eq("status", "terbit").maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props) {
  const b = await ambil((await params).slug);
  return b ? { title: b.meta_title || b.judul, description: b.meta_description || b.ringkasan } : {};
}

export default async function Detail({ params }: Props) {
  const b = await ambil((await params).slug);
  if (!b) notFound();
  const gambar = await urlGambar(b.gambar_utama_key);
  return (
    <Halaman judul={b.judul}>
      <article className="max-w-3xl">
        {b.diterbitkan_pada && <p className="text-sm text-[#5B6B64]">{tanggal(b.diterbitkan_pada)}</p>}
        {gambar && <img src={gambar} alt={b.gambar_alt ?? ""} className="mt-4 rounded" />}
        <div className="mt-6 whitespace-pre-line leading-relaxed">{b.konten}</div>
      </article>
    </Halaman>
  );
}
