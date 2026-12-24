
import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";
import { DEFAULT_OG_IMAGE, getSiteUrl, SITE_NAME } from "@/lib/seo";

import ShareButtons from "@/components/public/ShareButtons";
import ScrambleText from "@/components/public/ScrambleText";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Newspaper,
  Share2,
  BookOpen,
  MoveUpRight,
} from "lucide-react";

type Props = {
  params: Promise<{ slug: string }>;
};

async function ambil(slug: string) {
  const s = await createClient();

  const { data } = await s
    .from("berita")
    .select("*")
    .eq("slug", slug)
    .eq("status", "terbit")
    .maybeSingle();

  return data;
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await ambil(slug);

  if (!b) {
    return {
      title: "Berita Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const title = b.meta_title || b.judul;
  const description = b.meta_description || b.ringkasan;

  const ogImage =
    (b.og_image_key ? await urlGambar(b.og_image_key) : null) ||
    (b.gambar_utama_key ? await urlGambar(b.gambar_utama_key) : null) ||
    DEFAULT_OG_IMAGE;

  const canonical = b.canonical_url || `/berita/${b.slug}`;

  return {
    title,
    description,

    ...(b.focus_keyword ? { keywords: [b.focus_keyword] } : {}),

    alternates: {
      canonical,
    },

    openGraph: {
      title: b.og_title || title,
      description: b.og_description || description,
      url: `/berita/${b.slug}`,
      siteName: SITE_NAME,
      images: [{ url: ogImage, alt: b.gambar_alt || b.judul }],
      type: "article",
      publishedTime: b.diterbitkan_pada || b.dibuat_pada,
      modifiedTime:
        b.diperbarui_pada ||
        b.diterbitkan_pada ||
        b.dibuat_pada,
      locale: "id_ID",
    },

    twitter: {
      card: "summary_large_image",
      title: b.og_title || title,
      description: b.og_description || description,
      images: [ogImage],
    },
  };
}

async function DetailContent({ params }: Props) {
  const b = await ambil((await params).slug);

  if (!b) notFound();

  const gambar = await urlGambar(b.gambar_utama_key);
  const siteUrl = getSiteUrl();

  const artikelUrl =
    `${siteUrl.replace(/\/$/, "")}/berita/${b.slug}`;

  const tanggalTerbit =
    b.diterbitkan_pada || b.dibuat_pada;

  const tanggalUpdate =
    b.diperbarui_pada || tanggalTerbit;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: b.judul,
        description: b.ringkasan,
        image: gambar ? [gambar] : [`${siteUrl}/logo.png`],
        datePublished: tanggalTerbit,
        dateModified: tanggalUpdate,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": artikelUrl,
        },
        publisher: {
          "@type": "EducationalOrganization",
          name: SITE_NAME,
          logo: {
            "@type": "ImageObject",
            url: `${siteUrl}/logo.png`,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Berita",
            item: `${siteUrl}/berita`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: b.judul,
            item: artikelUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#171717]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* TOP NEWS STRIP */}
      <div className="border-b border-gray-200 bg-[#101820] text-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2.5 sm:px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span className="shrink-0 bg-[#D62828] px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-wider sm:text-[9px]">
              News Update
            </span>
            <span className="hidden truncate text-[11px] font-medium text-white/65 sm:block">
              Informasi dan perkembangan Pondok Pesantren Mansyaul Huda
            </span>
          </div>

          <Link
            href="/berita"
            className="flex shrink-0 items-center gap-1.5 text-[9px] font-bold text-white/75 transition hover:text-white sm:text-[10px]"
          >
            Semua Berita <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      {/* HEADER */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-4 sm:px-5 md:px-8 md:py-5">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#101820] text-white sm:h-12 sm:w-12">
              <Newspaper size={22} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-black leading-tight tracking-tight text-[#101820] sm:text-lg md:text-[19px]">
                MANSYAUL HUDA
              </p>
              <p className="mt-1 text-[7px] font-semibold uppercase tracking-[0.15em] text-gray-500 sm:text-[9px] sm:tracking-[0.22em]">
                Official News Portal
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link href="/" className="text-xs font-bold text-gray-600 transition hover:text-[#D62828]">
              Beranda
            </Link>
            <Link href="/berita" className="border-b-2 border-[#D62828] py-2 text-xs font-bold text-[#101820]">
              Berita
            </Link>
            <Link href="/profil" className="text-xs font-bold text-gray-600 transition hover:text-[#D62828]">
              Profil Pondok
            </Link>
          </nav>

          <Link
            href="/berita"
            className="hidden shrink-0 items-center gap-2 bg-[#101820] px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#D62828] sm:flex"
          >
            Jelajahi Berita <ArrowUpRight size={14} />
          </Link>

          <Link
            href="/berita"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-gray-200 text-[#101820] sm:h-10 sm:w-10 md:hidden"
            aria-label="Kembali ke berita"
          >
            <Newspaper size={18} />
          </Link>
        </div>
      </header>

      {/* BREADCRUMB */}
      <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-5 md:px-8 md:pt-7">
        <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-medium text-gray-400 sm:gap-2 sm:text-[11px]">
          <Link href="/" className="transition hover:text-[#D62828]">
            Beranda
          </Link>

          <ChevronRight size={12} />

          <Link href="/berita" className="transition hover:text-[#D62828]">
            Berita
          </Link>

          <ChevronRight size={12} />

          <span className="max-w-[180px] truncate font-semibold text-[#D62828] sm:max-w-[230px]">
            {b.judul}
          </span>
        </div>
      </div>

      {/* ARTICLE HEADING */}
      <section className="mx-auto max-w-[1100px] px-4 pb-8 pt-9 sm:px-5 sm:pt-10 md:px-8 md:pb-12 md:pt-14">
        <div className="mb-5 flex items-center gap-3 sm:mb-6">
          <span className="shrink-0 bg-[#D62828] px-3 py-1.5 text-[8px] font-extrabold uppercase tracking-wider text-white sm:text-[10px]">
            Berita & Informasi
          </span>
          <span className="h-px flex-1 bg-gray-200" />
          <span className="hidden text-[10px] font-bold uppercase tracking-widest text-gray-400 sm:block">
            Mansyaul Huda News
          </span>
        </div>

        <h1 className="max-w-[1050px] break-words text-[clamp(1.9rem,7vw,3.6rem)] font-black leading-[1.13] tracking-[-0.045em] text-[#101820]">
          <ScrambleText text={b.judul} duration={1500} />
        </h1>

        {b.ringkasan && (
          <p className="mt-5 max-w-[850px] whitespace-pre-line text-sm leading-7 text-gray-500 sm:mt-6 sm:text-[15px] sm:leading-8 md:text-[18px] md:leading-9">
            {b.ringkasan}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 border-y border-gray-200 py-5 sm:mt-8 sm:gap-x-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#101820] text-white sm:h-10 sm:w-10">
              <Newspaper size={18} />
            </div>
            <div>
              <p className="text-[8px] font-bold uppercase tracking-wider text-gray-400 sm:text-[9px]">
                Diterbitkan oleh
              </p>
              <p className="mt-1 text-[10px] font-bold text-[#101820] sm:text-xs">
                Redaksi Mansyaul Huda
              </p>
            </div>
          </div>

          <div className="hidden h-9 w-px bg-gray-200 sm:block" />

          <div className="flex items-center gap-2.5 text-gray-500">
            <CalendarDays size={16} className="shrink-0 text-[#D62828]" />
            <div>
              <p className="text-[8px] font-bold uppercase tracking-wider text-gray-400 sm:text-[9px]">
                Tanggal Publikasi
              </p>
              <p className="mt-1 text-[10px] font-semibold text-[#101820] sm:text-xs">
                {tanggal(tanggalTerbit)}
              </p>
            </div>
          </div>

          <div className="hidden h-9 w-px bg-gray-200 sm:block" />

          <div className="flex items-center gap-2 text-gray-500">
            <BookOpen size={16} className="shrink-0 text-[#D62828]" />
            <span className="text-[10px] font-semibold text-[#101820] sm:text-xs">
              Informasi & Kegiatan
            </span>
          </div>
        </div>
      </section>

      {/* HERO IMAGE */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-5 md:px-8">
        {gambar ? (
          <figure>
            <div className="relative flex min-h-[200px] w-full items-center justify-center overflow-hidden bg-[#F5F5F5] sm:min-h-[300px] md:min-h-[450px]">
              <Image
                src={gambar}
                alt={b.gambar_alt || b.judul}
                width={1600}
                height={1000}
                priority
                unoptimized
                sizes="(max-width: 768px) 100vw, 1320px"
                className="h-auto max-h-[750px] w-full object-contain"
              />
            </div>

            {b.gambar_alt && (
              <figcaption className="mt-2 text-[10px] text-gray-400 sm:mt-3 sm:text-[11px]">
                {b.gambar_alt}
              </figcaption>
            )}
          </figure>
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center bg-gray-100 sm:aspect-[16/7]">
            <Newspaper size={45} className="text-gray-300 sm:size-[54px]" />
          </div>
        )}
      </section>

      {/* MAIN CONTENT */}
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-5 sm:py-12 md:px-8 md:py-16">
        <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
          {/* ARTICLE */}
          <article className="min-w-0">
            <div className="mb-7 flex items-center gap-3 sm:mb-8">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#D62828] sm:text-[10px]">
                Article
              </span>
              <span className="h-px flex-1 bg-gray-200" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 sm:text-[10px]">
                Mansyaul Huda
              </span>
            </div>

            <div
              className="
                whitespace-pre-line break-words
                text-[15px] leading-[1.9]
                text-[#40464D]
                sm:text-[16px] sm:leading-[2]
                md:text-[17px] md:leading-[2.05]
                [&>p]:mb-6
                selection:bg-[#D62828]/15
              "
            >
              {b.konten}
            </div>

            {/* ARTICLE SHARE */}
            <div className="mt-10 border-y border-gray-200 py-6 sm:mt-12 sm:py-7">
              <div className="mb-5 flex items-center gap-2">
                <Share2 size={17} className="text-[#D62828]" />
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#101820] sm:text-xs">
                  Bagikan Artikel Ini
                </h3>
              </div>

              <ShareButtons
                title={b.judul}
                description={b.ringkasan}
                url={artikelUrl}
              />
            </div>

            {/* END ARTICLE */}
            <div className="mt-10 border-l-4 border-[#D62828] bg-[#F6F7F8] p-5 sm:mt-12 sm:p-7 md:p-9">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#D62828] sm:text-[10px]">
                Stay Informed
              </span>

              <h2 className="mt-4 text-xl font-black leading-tight tracking-tight text-[#101820] sm:text-2xl md:text-3xl">
                <ScrambleText text="Terus Ikuti Informasi dan Kabar Terbaru Mansyaul Huda." />
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-gray-500">
                Ikuti berbagai informasi, kegiatan, pendidikan, dan
                perkembangan Pondok Pesantren Mansyaul Huda melalui portal
                berita resmi kami.
              </p>

              <Link
                href="/berita"
                className="mt-6 inline-flex items-center gap-3 bg-[#101820] px-5 py-3.5 text-[9px] font-extrabold uppercase tracking-widest text-white transition hover:bg-[#D62828] sm:mt-7 sm:px-6 sm:py-4 sm:text-[10px]"
              >
                Baca Berita Lainnya <ArrowRight size={15} />
              </Link>
            </div>
          </article>

          {/* SIDEBAR */}
          <aside className="min-w-0 space-y-6 lg:space-y-8">
            {/* ABOUT PUBLISHER */}
            <div className="border border-gray-200">
              <div className="border-b border-gray-200 px-4 py-4 sm:px-5">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-[#101820] sm:text-xs">
                  Tentang Redaksi
                </h3>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex h-12 w-12 items-center justify-center bg-[#101820] text-white sm:h-14 sm:w-14">
                  <Newspaper size={25} />
                </div>

                <h4 className="mt-4 text-base font-black tracking-tight text-[#101820] sm:mt-5 sm:text-lg">
                  Mansyaul Huda
                </h4>

                <p className="mt-2 text-xs leading-6 text-gray-500">
                  Portal informasi resmi Pondok Pesantren Mansyaul Huda.
                  Menyajikan informasi pendidikan, aktivitas, dan perkembangan
                  pesantren.
                </p>

                <Link
                  href="/profil"
                  className="mt-4 inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-wider text-[#D62828] transition hover:gap-3 sm:mt-5 sm:text-[10px]"
                >
                  Tentang Kami <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            {/* ARTICLE INFO */}
            <div className="border border-gray-200">
              <div className="border-b border-gray-200 px-4 py-4 sm:px-5">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-[#101820] sm:text-xs">
                  Informasi Artikel
                </h3>
              </div>

              <div className="divide-y divide-gray-100 px-4 sm:px-5">
                <div className="py-4">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">
                    Kategori
                  </p>
                  <p className="mt-2 text-xs font-bold text-[#101820]">
                    Informasi & Kegiatan
                  </p>
                </div>

                <div className="py-4">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">
                    Tanggal Terbit
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#101820]">
                    <CalendarDays size={14} className="text-[#D62828]" />
                    {tanggal(tanggalTerbit)}
                  </p>
                </div>

                <div className="py-4">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">
                    Terakhir Diperbarui
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#101820]">
                    {tanggal(tanggalUpdate)}
                  </p>
                </div>
              </div>
            </div>

            {/* BACK TO NEWS */}
            <Link
              href="/berita"
              className="group flex items-center justify-between gap-3 border border-gray-200 p-4 transition hover:border-[#D62828] hover:bg-[#D62828] sm:p-5"
            >
              <div>
                <p className="text-[8px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-white/70 sm:text-[9px]">
                  Explore More
                </p>
                <p className="mt-2 text-sm font-black text-[#101820] group-hover:text-white">
                  Semua Berita
                </p>
              </div>

              <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-gray-100 text-[#101820] transition group-hover:bg-white/20 group-hover:text-white sm:h-10 sm:w-10">
                <ArrowUpRight size={18} />
              </div>
            </Link>
          </aside>
        </div>
      </section>

      {/* MORE NEWS CTA */}
      <section className="bg-[#101820]">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-7 px-4 py-12 sm:px-5 sm:py-14 md:flex-row md:items-center md:px-8 md:py-16">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[3px] w-8 bg-[#D62828]" />
              <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/50 sm:text-[10px]">
                Official Information Portal
              </span>
            </div>

            <h2 className="max-w-xl text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">
              <ScrambleText text="Informasi Terpercaya," />
              <span className="text-[#D62828]">
                {" "}<ScrambleText text="Cerita Bermakna." />
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-white/50">
              Mengenal lebih dekat pendidikan, kegiatan, dan kehidupan
              Pondok Pesantren Mansyaul Huda.
            </p>
          </div>

          <Link
            href="/profil"
            className="inline-flex w-fit items-center gap-3 bg-[#D62828] px-6 py-3.5 text-[9px] font-extrabold uppercase tracking-widest text-white transition hover:bg-white hover:text-[#101820] sm:px-7 sm:py-4 sm:text-[10px]"
          >
            Jelajahi Profil Pondok <MoveUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#0B1218]">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-5 px-4 py-6 sm:px-5 md:flex-row md:items-center md:px-8 md:py-7">
          <div>
            <p className="text-xs font-black tracking-wide text-white">
              MANSYAUL HUDA
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              Official News & Information Portal
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[10px] font-semibold text-white/50 sm:gap-5">
            <Link href="/" className="transition hover:text-white">
              Beranda
            </Link>
            <Link href="/berita" className="transition hover:text-white">
              Berita
            </Link>
            <Link href="/profil" className="transition hover:text-white">
              Profil
            </Link>
          </div>

          <p className="text-[9px] text-white/35 sm:text-[10px]">
            © {new Date().getFullYear()} Mansyaul Huda. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function Detail(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#F5F2EA]" />}>
      <DetailContent {...props} />
    </Suspense>
  );
}
