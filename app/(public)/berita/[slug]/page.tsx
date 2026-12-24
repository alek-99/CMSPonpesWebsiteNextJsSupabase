
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { tanggal, urlGambar } from "@/lib/public/util";
import { getSiteUrl, SITE_NAME } from "@/lib/seo";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Newspaper,
  Home,
  ChevronRight,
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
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
  const ogImage = b.og_image_key
    ? await urlGambar(b.og_image_key)
    : b.gambar_utama_key
      ? await urlGambar(b.gambar_utama_key)
      : null;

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
      images: ogImage ? [{ url: ogImage, alt: b.gambar_alt || b.judul }] : [],
      type: "article",
      publishedTime: b.diterbitkan_pada || b.dibuat_pada,
      modifiedTime: b.diperbarui_pada || b.diterbitkan_pada || b.dibuat_pada,
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title: b.og_title || title,
      description: b.og_description || description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function Detail({ params }: Props) {
  const b = await ambil((await params).slug);

  if (!b) notFound();

  const gambar = await urlGambar(b.gambar_utama_key);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        headline: b.judul,
        description: b.ringkasan,
        image: gambar ? [gambar] : [`${siteUrl}/logo.png`],
        datePublished: b.diterbitkan_pada || b.dibuat_pada,
        dateModified: b.diperbarui_pada || b.diterbitkan_pada || b.dibuat_pada,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${siteUrl}/berita/${b.slug}`,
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
            item: `${siteUrl}/berita/${b.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* =====================================
          HEADER
      ===================================== */}
      <section className="relative border-b-[8px] border-[#171713]">

        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="mx-auto max-w-7xl px-5 pb-10 pt-6 md:px-10 md:pb-14">

          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
              News & Stories
            </p>

            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
              Mansyaul Huda
            </p>
          </div>

          {/* Breadcrumb */}
          <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-black/40">
            <Link href="/" className="hover:text-[#D94326]">
              Beranda
            </Link>

            <ChevronRight size={12} />

            <Link href="/berita" className="hover:text-[#D94326]">
              Berita
            </Link>

            <ChevronRight size={12} />

            <span className="max-w-[180px] truncate text-[#D94326]">
              Artikel
            </span>
          </div>

          {/* Title */}
          <div className="mx-auto max-w-5xl py-14 text-center md:py-20">

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
              Artikel / Informasi Pondok
            </p>

            <h1 className="mt-7 text-3xl font-black uppercase leading-[1.1] tracking-[-0.045em] md:text-5xl lg:text-6xl">
              {b.judul}
            </h1>

            {b.ringkasan && (
              <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-black/55 md:text-base">
                {b.ringkasan}
              </p>
            )}

            {b.diterbitkan_pada && (
              <div className="mt-9 inline-flex items-center gap-2 border-y border-black/10 py-3 text-xs text-black/45">
                <CalendarDays size={15} className="text-[#D94326]" />
                Dipublikasikan pada {tanggal(b.diterbitkan_pada)}
              </div>
            )}

          </div>

        </div>
      </section>

      {/* =====================================
          ARTICLE IMAGE
      ===================================== */}
      <section className="mx-auto max-w-7xl px-5 pt-10 md:px-10 md:pt-14">

        {gambar ? (
          <div className="relative aspect-[16/9] overflow-hidden bg-[#E9E2D5] md:aspect-[16/8]">
            <Image
              src={gambar}
              alt={b.gambar_alt ?? b.judul}
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover"
            />

            <div className="absolute bottom-0 left-0 bg-[#D94326] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              Mansyaul Huda / News
            </div>
          </div>
        ) : (
          <div className="flex aspect-[16/7] items-center justify-center bg-[#EBE6DB]">
            <Newspaper size={48} className="text-[#D94326]" />
          </div>
        )}

      </section>

      {/* =====================================
          ARTICLE CONTENT
      ===================================== */}
      <section className="py-16 md:py-24">

        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-10 lg:grid-cols-[200px_1fr] lg:gap-20">

          {/* Sidebar */}
          <aside className="space-y-7">

            <div className="border-t-2 border-[#D94326] pt-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                Published By
              </p>

              <p className="mt-3 text-sm font-bold">
                Pondok Pesantren
              </p>

              <p className="mt-1 text-sm text-black/50">
            Mansyaul Huda
              </p>
            </div>

            <div className="border-t border-black/10 pt-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                Category
              </p>

              <p className="mt-3 text-sm text-black/60">
                Informasi & Kegiatan
              </p>
            </div>

            <Link
              href="/berita"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              <ArrowLeft size={15} />
              Semua Berita
            </Link>

          </aside>

          {/* Article */}
          <article className="min-w-0">

            <div className="mb-8 flex items-center gap-4">
              <span className="text-xs font-black text-[#D94326]">
                ARTICLE
              </span>

              <span className="h-px flex-1 bg-black/10" />

              <span className="text-[10px] font-bold uppercase tracking-wider text-black/35">
                Mansyaul Huda
              </span>
            </div>

            <div className="whitespace-pre-line break-words text-base leading-[2.1] text-[#55554F] md:text-[17px]">
              {b.konten}
            </div>

            {/* End article */}
            <div className="mt-14 border-y border-black/10 py-8">

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                Akhir Artikel
              </p>

              <h2 className="mt-4 text-2xl font-black uppercase leading-tight tracking-tight md:text-3xl">
                Terus Ikuti Kabar
                <br />
                <span className="text-[#D94326]">Mansyaul Huda.</span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-black/50">
                Dapatkan informasi terbaru seputar pendidikan,
                kegiatan, dan perkembangan pondok pesantren.
              </p>

              <Link
                href="/berita"
                className="mt-7 inline-flex items-center gap-3 bg-[#D94326] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B]"
              >
                <ArrowLeft size={16} />
                Kembali ke Berita
              </Link>

            </div>

          </article>

        </div>
      </section>

      {/* =====================================
          FOOTER CTA
      ===================================== */}
      <section className="bg-[#171713]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-12 md:flex-row md:items-center md:px-10">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
              Discover Mansyaul Huda
            </p>

            <h2 className="mt-3 text-2xl font-black uppercase text-white md:text-3xl">
              Kenali Pondok Lebih Dekat.
            </h2>
          </div>

          <Link
            href="/profil"
            className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-white transition hover:text-[#D94326]"
          >
            Jelajahi Profil Pondok
            <ArrowUpRight size={18} />
          </Link>

        </div>
      </section>

    </main>
  );
}
