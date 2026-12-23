import Link from "next/link";
import { Halaman, input, tombol } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";

type Cari = { q?: string; kategori?: string; page?: string };
const PER = 6;

export default async function Berita({ searchParams }: { searchParams: Promise<Cari> }) {
  const { q = "", kategori = "", page = "1" } = await searchParams;
  const hal = Math.max(1, Number(page) || 1);
  const s = await createClient();
  const { data: daftarKategori } = await s.from("berita_kategori").select("id, nama_kategori, slug").order("nama_kategori");

  let query = s.from("berita").select("*", { count: "exact" }).eq("status", "terbit");
  const k = daftarKategori?.find((x) => x.slug === kategori);
  if (k) query = query.eq("kategori_id", k.id);
  if (q) query = query.ilike("judul", `%${q}%`);
  const { data, count } = await query
    .order("diterbitkan_pada", { ascending: false })
    .range((hal - 1) * PER, hal * PER - 1);
  const berita = await Promise.all((data ?? []).map(async (b) => ({ ...b, gambar: await urlGambar(b.gambar_utama_key) })));
  const link = (p: number) => `/berita?${new URLSearchParams({ q, kategori, page: String(p) })}`;

  return (
    <Halaman judul="Berita">
      <form className="mb-8 flex flex-wrap items-end gap-3">
        <input name="q" defaultValue={q} placeholder="Cari judul" aria-label="Cari judul" className={`${input} max-w-xs`} />
        <select name="kategori" defaultValue={kategori} aria-label="Kategori" className={`${input} max-w-xs`}>
          <option value="">Semua kategori</option>
          {daftarKategori?.map((x) => <option key={x.id} value={x.slug}>{x.nama_kategori}</option>)}
        </select>
        <button className={tombol}>Cari</button>
      </form>
      {berita.length === 0 && <p>Tidak ada berita yang cocok.</p>}
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {berita.map((b) => (
          <li key={b.id}>
            <Link href={`/berita/${b.slug}`}>
              {b.gambar && <img src={b.gambar} alt={b.gambar_alt ?? ""} className="aspect-[4/3] w-full rounded object-cover" />}
              {b.diterbitkan_pada && <p className="mt-2 text-sm text-[#5B6B64]">{tanggal(b.diterbitkan_pada)}</p>}
              <h2 className="text-lg font-bold">{b.judul}</h2>
              <p className="text-sm">{b.ringkasan}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex gap-6 underline">
        {hal > 1 && <Link href={link(hal - 1)}>Sebelumnya</Link>}
        {hal * PER < (count ?? 0) && <Link href={link(hal + 1)}>Berikutnya</Link>}
      </div>
    </Halaman>
  );
}
