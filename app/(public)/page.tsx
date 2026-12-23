import Link from "next/link";
import { getBeranda } from "@/lib/public/data";

const tanggal = (t: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })
    .format(new Date(t));

const serif = "font-[family-name:var(--font-amiri)]";

export default async function Beranda() {
  const { periode, sambutan, berita } = await getBeranda();

  // Tanggal hari ini di Jakarta, format YYYY-MM-DD
  const hariIni = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  const buka = !!periode && hariIni >= periode.tanggal_mulai && hariIni <= periode.tanggal_selesai;

  return (
    <>
      <section className="bg-[#0F3D33] text-white">
        <div className="mx-auto grid max-w-6xl items-end gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className={`${serif} text-4xl font-bold leading-tight md:text-6xl`}>
              Pondok Pesantren Salafi Mansyaul Huda
            </h1>
            <p className="mt-5 max-w-xl text-white/80">
              Pendaftaran santri baru, kabar pondok, dan kegiatan santri dalam satu tempat.
            </p>
          </div>

          {/* Bingkai lengkung: status PSB */}
          <div className="rounded-t-[10rem] border-2 border-[#D9B45A] p-2">
            <div className="rounded-t-[10rem] border border-[#D9B45A]/60 px-6 pb-7 pt-16 text-center">
              <h2 className={`${serif} text-2xl font-bold`}>
                {buka ? "Pendaftaran dibuka" : "Pendaftaran belum dibuka"}
              </h2>
              {buka && periode ? (
                <>
                  <p className="mt-2 text-sm">Tahun ajaran {periode.tahun_ajaran}</p>
                  <p className="text-sm text-white/75">
                    {tanggal(periode.tanggal_mulai)} sampai {tanggal(periode.tanggal_selesai)}
                  </p>
                  <Link href="/psb/daftar" className="mt-5 block rounded bg-[#D9B45A] py-3 font-semibold text-[#0F3D33] hover:bg-[#E8C878]">
                    Daftar santri baru
                  </Link>
                </>
              ) : (
                <Link href="/psb" className="mt-5 block rounded border border-white/50 py-3 hover:bg-white/10">
                  Lihat info PSB
                </Link>
              )}
              <Link href="/psb/cek-status" className="mt-3 inline-block text-sm underline">
                Cek status pendaftaran
              </Link>
            </div>
          </div>
        </div>
      </section>

      {sambutan && (
        <section className="mx-auto max-w-3xl px-5 py-16">
          <h2 className={`${serif} text-3xl font-bold text-[#0F3D33]`}>{sambutan.judul}</h2>
          {/* konten ditampilkan sebagai teks; sanitasi dulu jika berupa HTML */}
          <p className="mt-4 line-clamp-6 whitespace-pre-line leading-relaxed">{sambutan.konten}</p>
          <Link href="/profil" className="mt-4 inline-block font-semibold text-[#0F3D33] underline">
            Baca profil pondok
          </Link>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className={`${serif} text-3xl font-bold text-[#0F3D33]`}>Berita terbaru</h2>
        {berita.length === 0 ? (
          <p className="mt-4">Belum ada berita yang diterbitkan.</p>
        ) : (
          <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {berita.map((b) => (
              <li key={b.id}>
                <Link href={`/berita/${b.slug}`} className="group block">
                  <div className="aspect-[4/3] overflow-hidden rounded bg-[#E3EBE6]">
                    {b.gambar && (
                      <img src={b.gambar} alt={b.gambar_alt ?? ""} className="h-full w-full object-cover" />
                    )}
                  </div>
                  {b.diterbitkan_pada && (
                    <p className="mt-3 text-sm text-[#5B6B64]">{tanggal(b.diterbitkan_pada)}</p>
                  )}
                  <h3 className={`${serif} mt-1 text-xl font-bold group-hover:underline`}>{b.judul}</h3>
                  <p className="mt-1 line-clamp-3 text-sm">{b.ringkasan}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
