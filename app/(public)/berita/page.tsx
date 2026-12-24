
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { buildPageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";
import ScrambleText from "@/components/public/ScrambleText";

import {
  ArrowUpRight,
  ArrowRight,
  Search,
  Newspaper,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

type Cari = {
  q?: string;
  kategori?: string;
  page?: string;
};

const PER = 6;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Cari>;
}): Promise<Metadata> {
  const { q = "", kategori = "" } = await searchParams;
  const parts: string[] = ["Berita & Artikel"];

  if (kategori) parts.push(`Kategori ${kategori}`);
  if (q.trim()) parts.push(`Pencarian "${q.trim()}"`);

  return buildPageMetadata({
    title: parts.join(" — "),
    description:
      "Kumpulan berita, artikel, pengumuman, dan dokumentasi kegiatan terbaru Pondok Pesantren Salafi Mansyaul Huda.",
    path: "/berita",
  });
}

export default async function Berita({
  searchParams,
}: {
  searchParams: Promise<Cari>;
}) {
  const {
    q = "",
    kategori = "",
    page = "1",
  } = await searchParams;

  const hal = Math.max(1, Number(page) || 1);
  const s = await createClient();

  const { data: daftarKategori } = await s
    .from("berita_kategori")
    .select("id, nama_kategori, slug")
    .order("nama_kategori");

  let query = s
    .from("berita")
    .select("*", { count: "exact" })
    .eq("status", "terbit");

  const k = daftarKategori?.find((x) => x.slug === kategori);

  if (k) query = query.eq("kategori_id", k.id);
  if (q.trim()) query = query.ilike("judul", `%${q.trim()}%`);

  const { data, count } = await query
    .order("diterbitkan_pada", { ascending: false })
    .range((hal - 1) * PER, hal * PER - 1);

  const berita = await Promise.all(
    (data ?? []).map(async (b) => ({
      ...b,
      gambar: await urlGambar(b.gambar_utama_key),
    })),
  );

  const total = count ?? 0;
  const totalHalaman = Math.ceil(total / PER);

  const linkHalaman = (p: number) =>
    `/berita?${new URLSearchParams({
      q,
      kategori,
      page: String(p),
    })}`;

  const kategoriAktif = daftarKategori?.find((x) => x.slug === kategori);

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">
      <section className="relative border-b-[8px] border-[#171713]">
        <div className="absolute right-0 top-0 h-full w-2.5 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-6 md:px-10 md:pb-20 md:pt-6">
          <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D94326] sm:text-[10px] sm:tracking-[0.2em]">
              News & Stories
            </p>
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-black/40 sm:text-[9px] sm:tracking-[0.15em]">
              Mansyaul Huda
            </p>
          </div>

          <div className="py-12 sm:py-14 md:py-20">
            <p className="text-center text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.3em]">
              Informasi dan Kegiatan Pondok
            </p>

            <h1 className="mt-5 text-center text-[clamp(3rem,14vw,9rem)] font-black uppercase leading-[0.86] tracking-[-0.085em]">
              <ScrambleText text="NEWS" />
              <br />
              <span className="text-[#D94326]">
                <ScrambleText text="& STORIES." />
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-center text-sm leading-7 text-black/55 sm:mt-8 sm:text-base sm:leading-8">
              Ikuti perkembangan, informasi, dokumentasi kegiatan, dan
              berbagai cerita inspiratif dari Pondok Pesantren Mansyaul Huda.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-black/40 sm:text-[9px] sm:tracking-[0.2em]">
              Informasi Terkini / {total} Publikasi
            </p>
            <Link
              href="#daftar-berita"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Jelajahi Berita <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section id="daftar-berita" className="scroll-mt-10 py-14 sm:py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <SectionLabel nomor="01" label="Latest Updates" />
              <h2 className="mt-5 text-2xl font-black uppercase tracking-tight sm:mt-6 sm:text-3xl md:text-5xl">
                <ScrambleText text="Kabar Terbaru." />
              </h2>
              <p className="mt-3 text-sm leading-7 text-black/50">
                Berbagai informasi dan aktivitas dari lingkungan pondok.
              </p>
            </div>

            <p className="text-[10px] font-bold uppercase tracking-wider text-black/40 sm:text-xs">
              Halaman {hal} / {Math.max(1, totalHalaman)}
            </p>
          </div>

          <form action="/berita" method="GET" className="mt-8 border-y border-black/10 py-5 sm:mt-10">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto] md:gap-4">
              <div className="relative min-w-0">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D94326]"
                />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Cari berita berdasarkan judul..."
                  aria-label="Cari berita"
                  className="h-12 w-full min-w-0 border border-black/10 bg-white/70 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/35 focus:border-[#D94326]"
                />
              </div>

              <select
                name="kategori"
                defaultValue={kategori}
                aria-label="Kategori berita"
                className="h-12 w-full min-w-0 border border-black/10 bg-white/70 px-4 text-sm outline-none transition focus:border-[#D94326]"
              >
                <option value="">Semua Kategori</option>
                {daftarKategori?.map((x) => (
                  <option key={x.id} value={x.slug}>
                    {x.nama_kategori}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-3 bg-[#D94326] px-6 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] md:w-auto md:px-7"
              >
                Cari Berita <ArrowUpRight size={16} />
              </button>
            </div>
          </form>

          {(q || kategori) && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs sm:mt-6 sm:gap-3">
              <span className="text-black/45">Filter aktif:</span>
              {q && <span className="break-all bg-[#EBE6DB] px-3 py-2">Pencarian: {q}</span>}
              {kategoriAktif && (
                <span className="bg-[#EBE6DB] px-3 py-2">
                  {kategoriAktif.nama_kategori}
                </span>
              )}
              <Link
                href="/berita"
                className="inline-flex items-center gap-1 font-bold text-[#D94326] hover:underline"
              >
                <X size={13} /> Hapus filter
              </Link>
            </div>
          )}

          {berita.length === 0 ? (
            <div className="my-12 border border-black/10 bg-[#EBE6DB] px-5 py-16 text-center sm:my-16 sm:px-6 sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center bg-white text-[#D94326]">
                <Newspaper size={30} />
              </div>
              <h3 className="mt-6 text-xl font-black uppercase sm:mt-7 sm:text-2xl">
                <ScrambleText text="Berita Tidak Ditemukan." />
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
                Belum ada berita yang sesuai dengan pencarian atau kategori
                yang dipilih.
              </p>
              <Link
                href="/berita"
                className="mt-6 inline-flex items-center gap-2 bg-[#D94326] px-6 py-3 text-xs font-bold uppercase text-white hover:bg-[#B8321B] sm:mt-7"
              >
                Lihat Semua Berita <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              {hal === 1 && berita[0] && (
                <article className="mt-8 grid gap-6 border-b border-black/10 pb-10 sm:mt-10 sm:gap-8 sm:pb-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14">
                  <Link
                    href={`/berita/${berita[0].slug}`}
                    className="group relative block aspect-[4/3] overflow-hidden bg-[#E9E2D5] sm:aspect-[16/10]"
                  >
                    {berita[0].gambar && (
                      <Image
                        src={berita[0].gambar}
                        alt={berita[0].gambar_alt ?? berita[0].judul}
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 1024px) 100vw, 65vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute left-3 top-3 bg-[#D94326] px-3 py-2 text-[8px] font-bold uppercase tracking-wider text-white sm:left-4 sm:top-4 sm:px-4 sm:text-[9px]">
                      Featured Story
                    </div>
                    <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center bg-white text-[#D94326] transition group-hover:bg-[#D94326] group-hover:text-white sm:bottom-4 sm:right-4 sm:h-11 sm:w-11">
                      <ArrowUpRight size={20} />
                    </div>
                  </Link>

                  <div className="flex min-w-0 flex-col justify-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Berita Pilihan
                    </p>

                    {berita[0].diterbitkan_pada && (
                      <p className="mt-4 flex items-center gap-2 text-xs text-black/40 sm:mt-5">
                        <CalendarDays size={14} />
                        {tanggal(berita[0].diterbitkan_pada)}
                      </p>
                    )}

                    <h3 className="mt-4 break-words text-2xl font-black leading-tight tracking-tight sm:mt-5 sm:text-3xl md:text-4xl">
                      <Link
                        href={`/berita/${berita[0].slug}`}
                        className="transition hover:text-[#D94326]"
                      >
                        {berita[0].judul}
                      </Link>
                    </h3>

                    <p className="mt-4 line-clamp-4 text-sm leading-7 text-black/55 sm:mt-5 sm:leading-8">
                      {berita[0].ringkasan}
                    </p>

                    <Link
                      href={`/berita/${berita[0].slug}`}
                      className="mt-6 inline-flex w-fit items-center gap-3 border-b border-[#D94326] pb-2 text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5 sm:mt-8 sm:text-xs"
                    >
                      Baca Selengkapnya <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              )}

              <div className="mt-10 flex items-center justify-between sm:mt-12">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] sm:text-xs">
                  {hal === 1 ? "Artikel Lainnya" : "Daftar Berita"}
                </h3>
                <span className="text-[9px] text-black/40 sm:text-[10px]">
                  {berita.length} Artikel
                </span>
              </div>

              <div className="mt-6 grid gap-x-6 gap-y-10 sm:mt-7 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3">
                {berita.slice(hal === 1 ? 1 : 0).map((b, index) => (
                  <article key={b.id} className="group min-w-0">
                    <Link
                      href={`/berita/${b.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-[#E9E2D5]"
                    >
                      {b.gambar && (
                        <Image
                          src={b.gambar}
                          alt={b.gambar_alt ?? b.judul}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-[#F5F2EA] text-[#D94326] transition group-hover:bg-[#D94326] group-hover:text-white sm:h-10 sm:w-10">
                        <ArrowUpRight size={18} />
                      </div>
                    </Link>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5">
                      <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#D94326] sm:text-[9px] sm:tracking-[0.15em]">
                        Article / {String(index + 1).padStart(2, "0")}
                      </span>
                      {b.diterbitkan_pada && (
                        <span className="text-[9px] text-black/40 sm:text-[10px]">
                          {tanggal(b.diterbitkan_pada)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 break-words text-lg font-black leading-snug tracking-tight transition group-hover:text-[#D94326] sm:text-xl">
                      <Link href={`/berita/${b.slug}`}>{b.judul}</Link>
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-black/50">
                      {b.ringkasan}
                    </p>

                    <Link
                      href={`/berita/${b.slug}`}
                      className="mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-[#D94326] transition group-hover:gap-4 sm:text-[10px]"
                    >
                      Baca Artikel <ArrowRight size={14} />
                    </Link>
                  </article>
                ))}
              </div>

              {totalHalaman > 1 && (
                <div className="mt-12 flex flex-col justify-between gap-5 border-t border-black/10 pt-6 sm:mt-16 sm:flex-row sm:items-center sm:pt-7">
                  <p className="text-xs text-black/45">
                    Menampilkan halaman {hal} dari {totalHalaman}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {hal > 1 && (
                      <Link
                        href={linkHalaman(hal - 1)}
                        className="flex h-10 items-center gap-2 border border-black/10 px-3 text-[10px] font-bold transition hover:border-[#D94326] hover:text-[#D94326] sm:h-11 sm:px-4 sm:text-xs"
                      >
                        <ChevronLeft size={16} /> Sebelumnya
                      </Link>
                    )}
                    {hal < totalHalaman && (
                      <Link
                        href={linkHalaman(hal + 1)}
                        className="flex h-10 items-center gap-2 bg-[#D94326] px-3 text-[10px] font-bold text-white transition hover:bg-[#B8321B] sm:h-11 sm:px-4 sm:text-xs"
                      >
                        Berikutnya <ChevronRight size={16} />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#171713]">
        <div className="absolute right-0 top-0 h-full w-2.5 bg-[#D94326] sm:w-3" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E56A4F]">
            Mansyaul Huda
          </p>
          <div className="mt-6 flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <h2 className="max-w-2xl text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-3xl md:text-5xl">
              <ScrambleText text="Setiap Kegiatan" />
              <span className="text-[#D94326]">
                {" "}<ScrambleText text="Punya Cerita." />
              </span>
            </h2>
            <Link
              href="/profil"
              className="inline-flex w-fit shrink-0 items-center gap-3 bg-[#D94326] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#171713] sm:px-7 sm:py-4"
            >
              Tentang Pondok <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionLabel({ nomor, label }: { nomor: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs font-black text-[#D94326]">{nomor}</span>
      <span className="h-px w-10 bg-[#D94326]" />
      <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/45 sm:text-[10px] sm:tracking-[0.2em]">
        {label}
      </span>
    </div>
  );
}
