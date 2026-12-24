
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import ScrambleText from "@/components/public/ScrambleText";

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

  return buildPageMetadata({
    title: album.judul,
    description,
    path: `/galeri/${slug}`,
    image: cover,
  });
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
    ? new Date(album.tanggal_kegiatan).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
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
    <main className="w-full overflow-hidden bg-[#F5F2EA] text-[#171713]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden border-b-[8px] border-[#171713]">
        <div className="absolute right-0 top-0 z-20 h-full w-2.5 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="w-full px-4 pb-10 pt-5 sm:px-6 md:px-12 md:pb-16 md:pt-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-3 border-b border-black/10 pb-4 text-[8px] font-bold uppercase tracking-[0.1em] sm:text-[9px] sm:tracking-[0.15em] md:text-[10px] md:tracking-[0.2em]">
            <div>
              <p className="text-[#D94326]">Dokumentasi</p>
              <p className="mt-1 text-black/45">Album Kegiatan</p>
            </div>
            <div className="text-center">
              <p className="text-[#D94326]">Mansyaul Huda</p>
              <p className="mt-1 text-black/45">Galeri Pesantren</p>
            </div>
            <div className="text-right">
              <p className="text-[#D94326]">Koleksi Foto</p>
              <p className="mt-1 text-black/45">Dokumentasi</p>
            </div>
          </div>

          <div className="mt-7">
            <Link
              href="/galeri"
              className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-black/45 transition hover:text-[#D94326] sm:text-[10px]"
            >
              <ArrowLeft size={14} />
              Kembali ke Galeri
            </Link>
          </div>

          <div className="py-9 sm:py-10 md:py-14">
            <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#D94326] sm:text-[10px] sm:tracking-[0.35em]">
              Dokumentasi Kegiatan
            </p>

            <h1 className="mt-5 max-w-5xl break-words text-[clamp(2.3rem,9vw,8rem)] font-black uppercase leading-[0.95] tracking-[-0.06em]">
              <ScrambleText text={album.judul} />
              <span className="text-[#D94326]">.</span>
            </h1>

            {album.deskripsi && (
              <p className="mt-6 max-w-2xl whitespace-pre-line break-words text-sm leading-7 text-black/55 sm:mt-7 sm:text-base sm:leading-8">
                {album.deskripsi}
              </p>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-black/10 pt-5 sm:flex-row sm:items-center sm:pt-6">
            <div className="flex flex-wrap items-center gap-5 sm:gap-7">
              {tanggal && (
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                    <CalendarDays size={18} />
                  </div>
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-widest text-black/40 sm:text-[9px]">
                      Tanggal Kegiatan
                    </p>
                    <p className="mt-1 text-xs font-bold">{tanggal}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                  <Images size={18} />
                </div>
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-widest text-black/40 sm:text-[9px]">
                    Total Foto
                  </p>
                  <p className="mt-1 text-xs font-bold">{foto.length} Foto</p>
                </div>
              </div>
            </div>

            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-black/40 sm:text-[9px] sm:tracking-[0.2em]">
              Pondok Pesantren Mansyaul Huda
            </p>
          </div>
        </div>
      </section>

      <section className="w-full px-4 py-14 sm:px-6 sm:py-16 md:px-12 md:py-24 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionLabel nomor="01" label="Koleksi Dokumentasi" />
            <h2 className="mt-5 text-2xl font-black uppercase tracking-tight sm:mt-6 sm:text-3xl md:text-5xl">
              <ScrambleText text="Galeri Foto." />
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">
              Kumpulan dokumentasi dan momen kegiatan Pondok Pesantren
              Mansyaul Huda.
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

        {error ? (
          <div className="mt-10 border border-red-200 bg-white p-6 sm:mt-12 sm:p-8 md:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D94326]">
              System Information
            </p>
            <h2 className="mt-4 text-xl font-bold sm:text-2xl">
              Gagal Memuat Foto
            </h2>
            <p className="mt-3 text-sm leading-7 text-black/55">
              Dokumentasi album belum dapat ditampilkan. Silakan coba kembali
              beberapa saat lagi.
            </p>
          </div>
        ) : foto.length === 0 ? (
          <div className="mt-10 border border-dashed border-black/20 bg-white/40 px-5 py-16 text-center sm:mt-12 sm:px-6 sm:py-20">
            <Images size={42} strokeWidth={1} className="mx-auto text-[#D94326]" />
            <h2 className="mt-6 text-xl font-bold sm:text-2xl">
              Belum Ada Foto
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
              Belum ada dokumentasi foto yang ditambahkan ke dalam album ini.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {foto.map((f, index) => (
              <div key={f.id} className="group relative min-w-0">
                <div className="relative aspect-square overflow-hidden bg-[#E6DFD2]">
                  {f.url ? (
                    <Image
                      src={f.url}
                      alt={f.alt_text ?? f.judul ?? album.judul}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon size={36} strokeWidth={1} className="text-black/20" />
                    </div>
                  )}

                  <div className="absolute left-2 top-2 bg-[#D94326] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-widest text-white sm:left-3 sm:top-3 sm:px-3 sm:py-2 sm:text-[9px]">
                    {(index + 1).toString().padStart(2, "0")}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2.5 pt-8 sm:p-4 sm:pt-10">
                    <p className="line-clamp-2 text-[9px] font-semibold text-white sm:text-xs">
                      {f.judul ?? album.judul}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-black/10 pt-7 sm:mt-16 sm:pt-8">
          <Link
            href="/galeri"
            className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5 sm:text-xs"
          >
            <ArrowLeft size={16} />
            Kembali ke Semua Album
          </Link>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#171713]">
        <div className="absolute right-0 top-0 h-full w-2.5 bg-[#D94326] sm:w-3 md:w-5" />
        <div className="w-full px-4 py-14 sm:px-6 sm:py-16 md:px-12 md:py-20 lg:px-16 xl:px-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
            Mansyaul Huda Memories
          </p>
          <h2 className="mt-5 max-w-3xl text-2xl font-black uppercase leading-tight text-white sm:text-3xl md:text-5xl lg:text-6xl">
            <ScrambleText text="Setiap Momen Menjadi Bagian Dari Perjalanan." />
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/55">
            Kenali lebih dekat kehidupan dan kegiatan pendidikan di Pondok
            Pesantren Mansyaul Huda.
          </p>
          <Link
            href="/profil"
            className="mt-7 inline-flex items-center gap-3 bg-[#D94326] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] sm:mt-8 sm:px-7"
          >
            Tentang Pondok <ArrowUpRight size={16} />
          </Link>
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
