import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";

export default async function Profil() {
  const s = await createClient();
  const { data } = await s.from("profil_ponpes").select("*");
  const urut = ["identitas", "sambutan", "sejarah", "visi", "misi"];
  const isi = await Promise.all((data ?? [])
    .sort((a, b) => urut.indexOf(a.jenis) - urut.indexOf(b.jenis))
    .map(async (p) => ({ ...p, gambar: await urlGambar(p.gambar_key) })));

  return (
    <Halaman judul="Profil pondok">
      {isi.length === 0 && <p>Profil belum diisi.</p>}
      {isi.map((p) => (
        <section key={p.id} id={p.jenis} className="mb-10 max-w-3xl">
          <h2 className="text-2xl font-bold">{p.judul}</h2>
          {p.gambar && <img src={p.gambar} alt={p.judul} className="mt-3 rounded" />}
          <p className="mt-3 whitespace-pre-line leading-relaxed">{p.konten}</p>
        </section>
      ))}
    </Halaman>
  );
}
