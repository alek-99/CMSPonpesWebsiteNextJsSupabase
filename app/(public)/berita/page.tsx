
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";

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

  const title = parts.join(" — ");
  const description =
    "Kumpulan berita, artikel, pengumuman, dan dokumentasi kegiatan terbaru Pondok Pesantren Salafi Mansyaul Huda.";

  return {
    title,
    description,
    alternates: {
      canonical: "/berita",
    },
    openGraph: {
      title,
      description,
      url: "/berita",
      type: "website",
    },
  };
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

  if (k) {
    query = query.eq("kategori_id", k.id);
  }

  if (q.trim()) {
    query = query.ilike("judul", `%${q.trim()}%`);
  }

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

  const kategoriAktif = daftarKategori?.find(
    (x) => x.slug === kategori,
  );

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">

      {/* =====================================
          HERO
      ===================================== */}
      <section className="relative border-b-[8px] border-[#171713]">

        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="mx-auto max-w-7xl px-5 pb-14 pt-6 md:px-10 md:pb-20">

          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
              News & Stories
            </p>

            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
              Mansyaul Huda
            </p>
          </div>

          <div className="py-14 md:py-20">

            <p className="text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#D94326]">
              Informasi dan Kegiatan Pondok
            </p>

            <h1 className="mt-5 text-center text-[clamp(3.5rem,11vw,9rem)] font-black uppercase leading-[0.82] tracking-[-0.085em]">
              NEWS
              <br />
              <span className="text-[#D94326]">& STORIES.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-xl text-center text-sm leading-8 text-black/55 md:text-base">
              Ikuti perkembangan, informasi, dokumentasi kegiatan,
              dan berbagai cerita inspiratif dari Pondok Pesantren
              Mansyaul Huda.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
              Informasi Terkini / {total} Publikasi
            </p>

            <Link
              href="#daftar-berita"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Jelajahi Berita
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          BERITA
      ===================================== */}
      <section
        id="daftar-berita"
        className="scroll-mt-10 py-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 md:px-10">

          {/* Section heading */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-[#D94326]">
                  01
                </span>
                <span className="h-px w-10 bg-[#D94326]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  Latest Updates
                </span>
              </div>

              <h2 className="mt-6 text-3xl font-black uppercase tracking-tight md:text-5xl">
                Kabar Terbaru.
              </h2>

              <p className="mt-3 text-sm text-black/50">
                Berbagai informasi dan aktivitas dari lingkungan pondok.
              </p>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-black/40">
              Halaman {hal} / {Math.max(1, totalHalaman)}
            </p>
          </div>

          {/* Search & Filter */}
          <form
            action="/berita"
            method="GET"
            className="mt-10 border-y border-black/10 py-5"
          >
            <div className="grid gap-4 md:grid-cols-[1fr_240px_auto]">

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D94326]"
                />

                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Cari berita berdasarkan judul..."
                  aria-label="Cari berita"
                  className="h-12 w-full border border-black/10 bg-white/70 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/35 focus:border-[#D94326]"
                />
              </div>

              <select
                name="kategori"
                defaultValue={kategori}
                aria-label="Kategori berita"
                className="h-12 border border-black/10 bg-white/70 px-4 text-sm outline-none transition focus:border-[#D94326]"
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
                className="flex h-12 items-center justify-center gap-3 bg-[#D94326] px-7 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B]"
              >
                Cari Berita
                <ArrowUpRight size={16} />
              </button>

            </div>
          </form>

          {/* Active filter */}
          {(q || kategori) && (
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">

              <span className="text-black/45">
                Filter aktif:
              </span>

              {q && (
                <span className="bg-[#EBE6DB] px-3 py-2">
                  Pencarian: {q}
                </span>
              )}

              {kategoriAktif && (
                <span className="bg-[#EBE6DB] px-3 py-2">
                  {kategoriAktif.nama_kategori}
                </span>
              )}

              <Link
                href="/berita"
                className="inline-flex items-center gap-1 font-bold text-[#D94326] hover:underline"
              >
                <X size={13} />
                Hapus filter
              </Link>
            </div>
          )}

          {/* Empty state */}
          {berita.length === 0 ? (
            <div className="my-16 border border-black/10 bg-[#EBE6DB] px-6 py-20 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center bg-white text-[#D94326]">
                <Newspaper size={30} />
              </div>

              <h3 className="mt-7 text-2xl font-black uppercase">
                Berita Tidak Ditemukan.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
                Belum ada berita yang sesuai dengan pencarian
                atau kategori yang dipilih.
              </p>

              <Link
                href="/berita"
                className="mt-7 inline-flex items-center gap-2 bg-[#D94326] px-6 py-3 text-xs font-bold uppercase text-white hover:bg-[#B8321B]"
              >
                Lihat Semua Berita
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              {/* Featured news */}
              {hal === 1 && berita[0] && (
                <article className="mt-10 grid gap-8 border-b border-black/10 pb-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14">

                  <Link
                    href={`/berita/${berita[0].slug}`}
                    className="group relative block aspect-[16/10] overflow-hidden bg-[#E9E2D5]"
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

                    <div className="absolute left-4 top-4 bg-[#D94326] px-4 py-2 text-[9px] font-bold uppercase tracking-wider text-white">
                      Featured Story
                    </div>

                    <div className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center bg-white text-[#D94326] transition group-hover:bg-[#D94326] group-hover:text-white">
                      <ArrowUpRight size={20} />
                    </div>
                  </Link>

                  <div className="flex flex-col justify-center">

                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Berita Pilihan
                    </p>

                    {berita[0].diterbitkan_pada && (
                      <p className="mt-5 flex items-center gap-2 text-xs text-black/40">
                        <CalendarDays size={14} />
                        {tanggal(berita[0].diterbitkan_pada)}
                      </p>
                    )}

                    <h3 className="mt-5 text-3xl font-black leading-tight tracking-tight md:text-4xl">
                      <Link
                        href={`/berita/${berita[0].slug}`}
                        className="transition hover:text-[#D94326]"
                      >
                        {berita[0].judul}
                      </Link>
                    </h3>

                    <p className="mt-5 line-clamp-4 text-sm leading-8 text-black/55">
                      {berita[0].ringkasan}
                    </p>

                    <Link
                      href={`/berita/${berita[0].slug}`}
                      className="mt-8 inline-flex w-fit items-center gap-3 border-b border-[#D94326] pb-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5"
                    >
                      Baca Selengkapnya
                      <ArrowUpRight size={16} />
                    </Link>

                  </div>
                </article>
              )}

              {/* News grid */}
              <div className="mt-12 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">
                  {hal === 1 ? "Artikel Lainnya" : "Daftar Berita"}
                </h3>

                <span className="text-[10px] text-black/40">
                  {berita.length} Artikel
                </span>
              </div>

              <div className="mt-7 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">

                {berita.slice(hal === 1 ? 1 : 0).map((b, index) => (
                  <article key={b.id} className="group">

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

                      <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center bg-[#F5F2EA] text-[#D94326] transition group-hover:bg-[#D94326] group-hover:text-white">
                        <ArrowUpRight size={18} />
                      </div>
                    </Link>

                    <div className="mt-5 flex items-center justify-between gap-3">

                      <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        Article / {String(index + 1).padStart(2, "0")}
                      </span>

                      {b.diterbitkan_pada && (
                        <span className="text-[10px] text-black/40">
                          {tanggal(b.diterbitkan_pada)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-xl font-black leading-snug tracking-tight transition group-hover:text-[#D94326]">
                      <Link href={`/berita/${b.slug}`}>
                        {b.judul}
                      </Link>
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-black/50">
                      {b.ringkasan}
                    </p>

                    <Link
                      href={`/berita/${b.slug}`}
                      className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition group-hover:gap-4"
                    >
                      Baca Artikel
                      <ArrowRight size={14} />
                    </Link>

                  </article>
                ))}

              </div>

              {/* Pagination */}
              {totalHalaman > 1 && (
                <div className="mt-16 flex flex-col justify-between gap-6 border-t border-black/10 pt-7 sm:flex-row sm:items-center">

                  <p className="text-xs text-black/45">
                    Menampilkan halaman {hal} dari {totalHalaman}
                  </p>

                  <div className="flex items-center gap-2">

                    {hal > 1 && (
                      <Link
                        href={linkHalaman(hal - 1)}
                        className="flex h-11 items-center gap-2 border border-black/10 px-4 text-xs font-bold transition hover:border-[#D94326] hover:text-[#D94326]"
                      >
                        <ChevronLeft size={16} />
                        Sebelumnya
                      </Link>
                    )}

                    {hal < totalHalaman && (
                      <Link
                        href={linkHalaman(hal + 1)}
                        className="flex h-11 items-center gap-2 bg-[#D94326] px-4 text-xs font-bold text-white transition hover:bg-[#B8321B]"
                      >
                        Berikutnya
                        <ChevronRight size={16} />
                      </Link>
                    )}

                  </div>
                </div>
              )}
            </>
          )}

        </div>
      </section>

      {/* =====================================
          CTA
      ===================================== */}
      <section className="relative overflow-hidden bg-[#171713]">
        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326]" />

        <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E56A4F]">
            Mansyaul Huda
          </p>

          <div className="mt-7 flex flex-col justify-between gap-8 md:flex-row md:items-end">

            <h2 className="max-w-2xl text-3xl font-black uppercase leading-tight tracking-tight text-white md:text-5xl">
              Setiap Kegiatan
              <span className="text-[#D94326]"> Punya Cerita.</span>
            </h2>

            <Link
              href="/profil"
              className="inline-flex shrink-0 items-center gap-3 bg-[#D94326] px-7 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#171713]"
            >
              Tentang Pondok
              <ArrowUpRight size={17} />
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}
