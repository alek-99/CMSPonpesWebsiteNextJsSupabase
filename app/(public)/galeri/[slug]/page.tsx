
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";
import { getSiteUrl } from "@/lib/seo";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Images,
  ImageIcon,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: album } = await supabase
    .from("galeri_album")
    .select("judul, deskripsi, cover_key")
    .eq("slug", slug)
    .eq("status", "terbit")
    .maybeSingle();

  if (!album) {
    return {
      title: "Album Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const cover = await urlGambar(album.cover_key);
  const description =
    album.deskripsi || `Dokumentasi foto kegiatan ${album.judul}.`;

  return {
    title: album.judul,
    description,
    alternates: {
      canonical: `/galeri/${slug}`,
    },
    openGraph: {
      title: album.judul,
      description,
      url: `/galeri/${slug}`,
      type: "website",
      images: cover ? [{ url: cover, alt: album.judul }] : [],
    },
  };
}

export default async function Album({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: album, error: albumError } = await supabase
    .from("galeri_album")
    .select("*")
    .eq("slug", slug)
    .eq("status", "terbit")
    .maybeSingle();

  if (albumError || !album) notFound();

  const { data, error } = await supabase
    .from("galeri_foto")
    .select("*")
    .eq("album_id", album.id)
    .eq("status", "terbit")
    .order("urutan");

  const foto = await Promise.all(
    (data ?? []).map(async (f) => ({
      ...f,
      url: await urlGambar(f.object_key),
    })),
  );

  const tanggal = album.tanggal_kegiatan
    ? new Date(album.tanggal_kegiatan).toLocaleDateString(
        "id-ID",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        },
      )
    : null;

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: album.judul,
    description: album.deskripsi || `Album foto ${album.judul}`,
    url: `${siteUrl}/galeri/${album.slug}`,
  };

  return (
    // <Halaman judul={album.judul}>

      <main className="w-full overflow-hidden bg-[#F5F2EA] text-[#171713]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* =====================================
            HERO DETAIL ALBUM
        ===================================== */}
        <section className="relative overflow-hidden border-b-[8px] border-[#171713]">

          <div className="absolute right-0 top-0 z-20 h-full w-3 bg-[#D94326] md:w-5" />

          <div className="w-full px-5 pb-12 pt-6 md:px-12 md:pb-16 lg:px-16 xl:px-20">

            {/* TOP INFORMATION */}
            <div className="grid grid-cols-3 border-b border-black/10 pb-4 text-[9px] font-bold uppercase tracking-[0.15em] md:text-[10px] md:tracking-[0.2em]">

              <div>
                <p className="text-[#D94326]">
                  Dokumentasi
                </p>

                <p className="mt-1 text-black/45">
                  Album Kegiatan
                </p>
              </div>

              <div className="text-center">
                <p className="text-[#D94326]">
                  Mansyaul Huda
                </p>

                <p className="mt-1 text-black/45">
                  Galeri Pesantren
                </p>
              </div>

              <div className="text-right">
                <p className="text-[#D94326]">
                  Koleksi Foto
                </p>

                <p className="mt-1 text-black/45">
                  Dokumentasi
                </p>
              </div>

            </div>

            {/* BREADCRUMB */}
            <div className="mt-8">
              <Link
                href="/galeri"
                className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-black/45 transition hover:text-[#D94326]"
              >
                <ArrowLeft size={14} />
                Kembali ke Galeri
              </Link>
            </div>

            {/* HEADLINE */}
            <div className="py-10 md:py-14">

              <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#D94326]">
                Dokumentasi Kegiatan
              </p>

              <h1 className="mt-5 max-w-5xl text-4xl font-black uppercase leading-[0.95] tracking-[-0.06em] md:text-6xl lg:text-8xl">
                {album.judul}
                <span className="text-[#D94326]">.</span>
              </h1>

              {album.deskripsi && (
                <p className="mt-7 max-w-2xl whitespace-pre-line text-sm leading-8 text-black/55 md:text-base">
                  {album.deskripsi}
                </p>
              )}

            </div>

            {/* ALBUM INFORMATION */}
            <div className="flex flex-wrap items-center justify-between gap-5 border-t border-black/10 pt-6">

              <div className="flex flex-wrap items-center gap-7">

                {tanggal && (
                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                        Tanggal Kegiatan
                      </p>

                      <p className="mt-1 text-xs font-bold">
                        {tanggal}
                      </p>
                    </div>

                  </div>
                )}

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                    <Images size={18} />
                  </div>

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                      Total Foto
                    </p>

                    <p className="mt-1 text-xs font-bold">
                      {foto.length} Foto
                    </p>
                  </div>

                </div>

              </div>

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
                Pondok Pesantren Mansyaul Huda
              </p>

            </div>

          </div>
        </section>

        {/* =====================================
            DAFTAR FOTO
        ===================================== */}
        <section className="w-full px-5 py-16 md:px-12 md:py-24 lg:px-16 xl:px-20">

          {/* SECTION HEADER */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <div className="flex items-center gap-4">

                <span className="text-xs font-black text-[#D94326]">
                  01
                </span>

                <span className="h-px w-10 bg-[#D94326]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  Koleksi Dokumentasi
                </span>

              </div>

              <h2 className="mt-6 text-3xl font-black uppercase tracking-tight md:text-5xl">
                Galeri Foto.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">
                Kumpulan dokumentasi dan momen kegiatan
                Pondok Pesantren Mansyaul Huda.
              </p>

            </div>

            <div className="flex items-center gap-3 border-t border-black/10 pt-4 md:border-t-0 md:pt-0">

              <div className="flex h-11 w-11 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                <ImageIcon size={21} />
              </div>

              <div>
                <p className="text-2xl font-black tabular-nums">
                  {foto.length.toString().padStart(2, "0")}
                </p>

                <p className="text-[9px] font-bold uppercase tracking-widest text-black/45">
                  Foto Tersedia
                </p>
              </div>

            </div>

          </div>

          {/* ERROR STATE */}
          {error ? (

            <div className="mt-12 border border-red-200 bg-white p-8 md:p-12">

              <p className="text-xs font-bold uppercase tracking-widest text-[#D94326]">
                System Information
              </p>

              <h2 className="mt-4 text-2xl font-bold">
                Gagal Memuat Foto
              </h2>

              <p className="mt-3 text-sm leading-7 text-black/55">
                Dokumentasi album belum dapat ditampilkan.
                Silakan coba kembali beberapa saat lagi.
              </p>

            </div>

          ) : foto.length === 0 ? (

            /* EMPTY STATE */
            <div className="mt-12 border border-dashed border-black/20 bg-white/40 px-6 py-20 text-center">

              <Images
                size={42}
                strokeWidth={1}
                className="mx-auto text-[#D94326]"
              />

              <h2 className="mt-6 text-2xl font-bold">
                Belum Ada Foto
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
                Belum ada dokumentasi foto yang ditambahkan
                ke dalam album ini.
              </p>

            </div>

          ) : (

            /* FOTO GRID */
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">

              {foto.map((f, index) => (

                <div
                  key={f.id}
                  className="group relative min-w-0"
                >

                  <div className="relative aspect-square overflow-hidden bg-[#E6DFD2]">

                    {f.url ? (
                      <Image
                        src={f.url}
                        alt={f.alt_text ?? f.judul ?? album.judul}
                        fill
                        unoptimized
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ImageIcon
                          size={36}
                          strokeWidth={1}
                          className="text-black/20"
                        />
                      </div>
                    )}

                    {/* NUMBER */}
                    <div className="absolute left-3 top-3 bg-[#D94326] px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-white">
                      {(index + 1).toString().padStart(2, "0")}
                    </div>

                    {/* HOVER OVERLAY */}
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100">

                      <p className="text-xs font-semibold text-white">
                        {f.judul ?? album.judul}
                      </p>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

          {/* BACK BUTTON */}
          <div className="mt-16 border-t border-black/10 pt-8">

            <Link
              href="/galeri"
              className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5"
            >
              <ArrowLeft size={16} />
              Kembali ke Semua Album
            </Link>

          </div>

        </section>

        {/* =====================================
            CTA
        ===================================== */}
        <section className="relative overflow-hidden bg-[#171713]">

          <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326] md:w-5" />

          <div className="w-full px-5 py-16 md:px-12 md:py-20 lg:px-16 xl:px-20">

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
              Mansyaul Huda Memories
            </p>

            <h2 className="mt-5 max-w-3xl text-3xl font-black uppercase leading-tight text-white md:text-5xl lg:text-6xl">
              Setiap Momen Menjadi Bagian Dari Perjalanan.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/55">
              Kenali lebih dekat kehidupan dan kegiatan
              pendidikan di Pondok Pesantren Mansyaul Huda.
            </p>

            <Link
              href="/profil"
              className="mt-8 inline-flex items-center gap-3 bg-[#D94326] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B]"
            >
              Tentang Pondok
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </section>

      </main>

    // </Halaman>
  );
}
