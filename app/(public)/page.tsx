
import type { Metadata } from "next";
import Link from "next/link";

import {
  getBeranda,
  getGaleriBeranda,
  getPengaturan,
} from "@/lib/public/data";

import {
  buildPageMetadata,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  getPengaturanStatic,
  getPublicImageUrl,
  getSiteUrl,
  SITE_NAME,
} from "@/lib/seo";

import ScrambleText from "@/components/public/ScrambleText";

import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Images,
  Camera,
} from "lucide-react";

/* ==========================================
   HELPER
========================================== */

const tanggal = (t: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(t));

const serif = "font-[family-name:var(--font-amiri)]";

/* ==========================================
   SEO METADATA
========================================== */

export async function generateMetadata(): Promise<Metadata> {
  const pengaturan = await getPengaturanStatic();

  const namaPondok = pengaturan.nama_pondok || SITE_NAME;
  const title = pengaturan.seo_title || DEFAULT_TITLE;

  const description =
    pengaturan.seo_description ||
    pengaturan.deskripsi_singkat ||
    DEFAULT_DESCRIPTION;

  const image =
    getPublicImageUrl(pengaturan.logo_key) || DEFAULT_OG_IMAGE;

  return {
    ...buildPageMetadata({
      title,
      description,
      path: "/",
      image,
      siteName: namaPondok,
    }),
    title: {
      absolute: title,
    },
  };
}

/* ==========================================
   MAIN PAGE
========================================== */

export default async function Beranda() {
  const [
    { periode, sambutan, berita },
    galeri,
    pengaturan,
  ] = await Promise.all([
    getBeranda(),
    getGaleriBeranda(),
    getPengaturan(),
  ]);

  const siteUrl = getSiteUrl();

  const namaPondok = pengaturan.nama_pondok || SITE_NAME;

  /* ==========================================
     STRUCTURED DATA
  ========================================== */

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: namaPondok,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        description:
          pengaturan.seo_description ||
          pengaturan.deskripsi_singkat ||
          DEFAULT_DESCRIPTION,

        ...(pengaturan.alamat
          ? { address: pengaturan.alamat }
          : {}),

        ...(pengaturan.email_kontak
          ? { email: pengaturan.email_kontak }
          : {}),

        ...(pengaturan.nomor_whatsapp
          ? { telephone: pengaturan.nomor_whatsapp }
          : {}),

        sameAs: [
          pengaturan.link_facebook,
          pengaturan.link_instagram,
          pengaturan.link_youtube,
        ].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: namaPondok,
        inLanguage: "id-ID",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
      },
    ],
  };

  /* ==========================================
     PSB STATUS
  ========================================== */

  const hariIni = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const buka =
    !!periode &&
    hariIni >= periode.tanggal_mulai &&
    hariIni <= periode.tanggal_selesai;

  const linkPSB = buka ? "/psb/daftar" : "/psb";

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">

      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* ==========================================
          HERO EDITORIAL
      ========================================== */}

      <section className="relative isolate overflow-hidden border-b-[6px] border-[#171713] bg-[#F5F2EA] sm:border-b-[8px]">

        {/* RIGHT ACCENT */}

        <div className="absolute right-0 top-0 z-30 h-full w-2 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="relative mx-auto flex min-h-[760px] max-w-[1500px] flex-col px-5 pb-8 pt-5 sm:min-h-[820px] sm:px-8 sm:pt-7 md:min-h-[850px] md:px-12 lg:min-h-[850px]">

          {/* TOP INFORMATION */}

          <div className="relative z-20 grid grid-cols-3 border-b border-black/10 pb-4 text-[7px] font-bold uppercase tracking-[0.1em] sm:text-[9px] sm:tracking-[0.15em] md:text-[10px] md:tracking-[0.18em]">

            <div>
              <p className="text-[#D94326]">
                Menuntut Ilmu
              </p>

              <p className="mt-1 text-black/60">
                Membangun Generasi
              </p>
            </div>

            <div className="text-center">
              <p className="text-[#D94326]">
                Berilmu
              </p>

              <p className="mt-1 text-black/60">
                Berakhlakul Karimah
              </p>
            </div>

            <div className="text-right">
              <p className="text-[#D94326]">
                Masa Depan
              </p>

              <p className="mt-1 text-black/60">
                Generasi Islami
              </p>
            </div>

          </div>

          {/* MAIN TITLE */}

          <div className="relative z-20 mt-12 text-center sm:mt-14 md:mt-16 lg:mt-14">

            <h1 className="flex flex-col items-center justify-center text-[clamp(3.1rem,12vw,10.5rem)] font-black uppercase leading-[0.82] tracking-[-0.085em] sm:flex-row sm:flex-wrap sm:gap-x-3 md:gap-x-5">

              <ScrambleText
                text="SELAMAT"
                duration={1400}
                className="block text-[#171713]"
              />

              <ScrambleText
                text="DATANG"
                duration={1700}
                className="block text-[#D94326]"
              />

            </h1>

            <p className="mx-auto mt-6 max-w-xl px-3 text-[8px] font-bold uppercase leading-relaxed tracking-[0.18em] text-black/55 sm:mt-7 sm:text-[10px] sm:tracking-[0.3em] md:text-xs">

              Di Website Resmi Pondok Pesantren Mansyaul Huda

            </p>

          </div>

          {/* HERO IMAGE */}

          <div className="pointer-events-none absolute inset-x-0 bottom-[185px] z-0 mx-auto flex h-[250px] items-end justify-center sm:bottom-[155px] sm:h-[340px] md:bottom-[115px] md:h-[480px] md:w-[75%] lg:bottom-[100px] lg:h-[500px]">

            {/* CIRCLE BACKGROUND */}

            <div className="absolute bottom-0 left-1/2 -z-10 aspect-square w-[220px] -translate-x-1/2 rounded-full bg-[#E8DFCF] sm:w-[310px] md:w-[410px] lg:w-[440px]" />

            <img
              src="/images/poto-bersama.png"
              alt="Keluarga besar Pondok Pesantren Mansyaul Huda"
              className="h-full w-full object-contain object-bottom"
            />

          </div>

          {/* LEFT INFORMATION DESKTOP */}

          <div className="absolute left-8 top-[43%] z-20 hidden max-w-[165px] lg:block xl:left-12">

            <p className="text-[10px] font-bold uppercase tracking-widest text-[#D94326]">
              Pendidikan Islam
            </p>

            <p className="mt-3 text-xs leading-6 text-black/65">
              Membentuk generasi yang memahami ilmu agama,
              menjaga akhlak, dan memberikan manfaat bagi masyarakat.
            </p>

            <Link
              href="/profil"
              className="mt-5 inline-flex items-center gap-2 border-b border-[#D94326] pb-1 text-[10px] font-bold uppercase tracking-wider transition hover:text-[#D94326]"
            >
              Kenali Pondok
              <ArrowUpRight size={13} />
            </Link>

          </div>

          {/* PSB CARD DESKTOP */}

          <div className="absolute right-10 top-[42%] z-20 hidden w-[185px] rotate-2 border border-black/10 bg-white/95 p-3 shadow-xl transition duration-300 hover:rotate-0 lg:block xl:right-16 xl:w-[210px]">

            <div className="flex items-center justify-between border-b border-black/10 pb-2">

              <span className="text-[9px] font-black uppercase tracking-wider">
                PSB INFORMATION
              </span>

              <GraduationCap size={15} />

            </div>

            <div className="mt-3 flex h-24 items-center justify-center bg-[#EAE5D9]">

              <div className="text-center">

                <BookOpen
                  size={35}
                  strokeWidth={1}
                  className="mx-auto text-[#D94326]"
                />

                <p className="mt-2 text-[9px] font-bold uppercase tracking-widest">
                  Tahun Ajaran
                </p>

                <p className="text-xs font-bold">
                  {periode?.tahun_ajaran || "Informasi PSB"}
                </p>

              </div>

            </div>

            <div className="mt-3">

              <p className="text-[9px] font-bold uppercase text-[#D94326]">
                {buka ? "Pendaftaran Dibuka" : "Informasi Pendaftaran"}
              </p>

              <p className="mt-1 text-[10px] leading-5 text-black/60">

                {buka && periode
                  ? `${tanggal(periode.tanggal_mulai)} - ${tanggal(periode.tanggal_selesai)}`
                  : "Lihat informasi penerimaan santri baru."}

              </p>

              <Link
                href={linkPSB}
                className="mt-3 flex items-center justify-between bg-[#171713] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-white transition hover:bg-[#D94326]"
              >
                Lihat Informasi
                <ArrowUpRight size={13} />
              </Link>

            </div>

          </div>

          {/* MOBILE DESCRIPTION */}

          <div className="relative z-20 mt-auto flex flex-col items-center pt-[300px] sm:pt-[350px] lg:hidden">

            <p className="max-w-xs text-center text-xs leading-6 text-black/65 sm:text-sm">
              Membentuk generasi berilmu, berakhlakul karimah,
              dan bermanfaat bagi umat.
            </p>

            <div className="mt-5 flex w-full max-w-sm gap-2">

              <Link
                href={linkPSB}
                className="flex min-w-0 flex-1 items-center justify-center gap-1.5 bg-[#D94326] px-2 py-3 text-center text-[9px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] sm:gap-2 sm:px-4 sm:text-[10px]"
              >
                {buka ? "Daftar Santri" : "Informasi PSB"}
                <ArrowUpRight size={14} className="shrink-0" />
              </Link>

              <Link
                href="/profil"
                className="flex min-w-0 flex-1 items-center justify-center border border-black/30 px-2 py-3 text-center text-[9px] font-bold uppercase tracking-wider transition hover:bg-black hover:text-white sm:px-4 sm:text-[10px]"
              >
                Profil Pondok
              </Link>

            </div>

          </div>

          {/* DESKTOP BUTTONS */}

          <div className="absolute bottom-10 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 lg:flex">

            <Link
              href={linkPSB}
              className="inline-flex items-center gap-2 bg-[#D94326] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#B8321B]"
            >
              {buka ? "Daftar Santri Baru" : "Informasi PSB"}
              <ArrowUpRight size={15} />
            </Link>

            <Link
              href="/profil"
              className="inline-flex items-center gap-2 border border-black/30 bg-white/30 px-6 py-3 text-[10px] font-bold uppercase tracking-wider transition hover:bg-black hover:text-white"
            >
              Kenali Pondok
              <ArrowRight size={15} />
            </Link>

          </div>

        </div>

      </section>

      {/* ==========================================
          SAMBUTAN
      ========================================== */}

      {sambutan && (

        <section className="border-b border-black/10 bg-[#F5F2EA]">

          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 sm:py-16 md:grid-cols-[0.8fr_1.8fr] md:items-center md:px-10 md:py-24">

            <div>

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.25em]">
                Mengenal Kami
              </p>

              <h2 className={`${serif} mt-3 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl`}>
                <ScrambleText
                  text="Sambutan"
                  duration={1200}
                />

                <br />

                <ScrambleText
                  text="Pondok Pesantren"
                  duration={1600}
                />
              </h2>

              <div className="mt-5 h-1 w-16 bg-[#D94326]" />

            </div>

            <div>

              <h3 className={`${serif} text-2xl font-bold leading-snug sm:text-3xl`}>
                {sambutan.judul}
              </h3>

              <p className="mt-5 line-clamp-6 whitespace-pre-line text-sm leading-7 text-black/65 sm:text-base sm:leading-8">
                {sambutan.konten}
              </p>

              <Link
                href="/profil"
                className="mt-7 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5 sm:text-xs"
              >
                Selengkapnya Tentang Kami
                <ArrowRight size={16} />
              </Link>

            </div>

          </div>

        </section>

      )}

      {/* ==========================================
          BERITA TERBARU
      ========================================== */}

      <section className="bg-[#F5F2EA]">

        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16 md:px-10 md:py-24">

          {/* SECTION HEADER */}

          <div className="flex flex-col justify-between gap-5 border-b border-black/15 pb-7 sm:flex-row sm:items-end">

            <div>

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.25em]">
                Kabar dan Aktivitas
              </p>

              <h2 className={`${serif} mt-2 text-3xl font-bold sm:text-4xl md:text-5xl`}>
                <ScrambleText
                  text="Berita Terbaru"
                  duration={1400}
                />
              </h2>

              <p className="mt-2 max-w-md text-xs leading-6 text-black/50 sm:text-sm">
                Cerita dan kegiatan dari keluarga besar pondok pesantren.
              </p>

            </div>

            <Link
              href="/berita"
              className="inline-flex items-center gap-2 self-start text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4 sm:self-auto sm:text-xs"
            >
              Semua Berita
              <ArrowUpRight size={16} />
            </Link>

          </div>

          {/* NEWS LIST */}

          {berita.length === 0 ? (

            <div className="py-16 text-center">

              <BookOpen
                size={35}
                strokeWidth={1}
                className="mx-auto text-black/30"
              />

              <p className="mt-4 text-sm text-black/50">
                Belum ada berita yang diterbitkan.
              </p>

            </div>

          ) : (

            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-8">

              {berita.map((b, index) => (

                <article key={b.id} className="min-w-0">

                  <Link
                    href={`/berita/${b.slug}`}
                    className="group block"
                  >

                    {/* IMAGE */}

                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E6DFD2]">

                      {b.gambar ? (

                        <img
                          src={b.gambar}
                          alt={b.gambar_alt ?? b.judul}
                          loading={index === 0 ? "eager" : "lazy"}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />

                      ) : (

                        <div className="flex h-full items-center justify-center">

                          <BookOpen
                            size={45}
                            strokeWidth={1}
                            className="text-black/20"
                          />

                        </div>

                      )}

                      <span className="absolute left-3 top-3 bg-[#D94326] px-3 py-1.5 text-[8px] font-bold uppercase tracking-widest text-white sm:left-4 sm:top-4 sm:text-[9px]">
                        Berita {String(index + 1).padStart(2, "0")}
                      </span>

                    </div>

                    {/* DATE */}

                    {b.diterbitkan_pada && (

                      <p className="mt-4 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-wider text-[#D94326] sm:mt-5 sm:text-[10px]">

                        <CalendarDays size={13} />

                        {tanggal(b.diterbitkan_pada)}

                      </p>

                    )}

                    {/* TITLE */}

                    <h3 className={`${serif} mt-2 text-xl font-bold leading-snug transition group-hover:text-[#D94326] sm:text-2xl`}>
                      {b.judul}
                    </h3>

                    {/* DESCRIPTION */}

                    <p className="mt-2 line-clamp-3 text-xs leading-7 text-black/55 sm:text-sm">
                      {b.ringkasan}
                    </p>

                    {/* READ MORE */}

                    <span className="mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider sm:text-[10px]">

                      Baca Selengkapnya

                      <ArrowRight
                        size={14}
                        className="transition-transform group-hover:translate-x-1"
                      />

                    </span>

                  </Link>

                </article>

              ))}

            </div>

          )}

        </div>

      </section>

      {/* ==========================================
          GALERI KEGIATAN
      ========================================== */}

      <section className="overflow-hidden border-y border-black/10 bg-[#EAE5D9]">

        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16 md:px-10 md:py-24">

          {/* HEADER */}

          <div className="flex flex-col justify-between gap-5 border-b border-black/15 pb-7 sm:flex-row sm:items-end">

            <div>

              <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.25em]">

                <Camera size={14} />

                Dokumentasi Kegiatan

              </p>

              <h2 className={`${serif} mt-2 text-3xl font-bold sm:text-4xl md:text-5xl`}>
                <ScrambleText
                  text="Cerita Dalam Gambar"
                  duration={1600}
                />
              </h2>

              <p className="mt-2 max-w-lg text-xs leading-7 text-black/55 sm:text-sm">
                Mengabadikan berbagai momen, aktivitas, dan perjalanan
                pendidikan keluarga besar Pondok Pesantren Mansyaul Huda.
              </p>

            </div>

            <Link
              href="/galeri"
              className="inline-flex items-center gap-2 self-start text-[10px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4 sm:self-auto sm:text-xs"
            >
              Lihat Semua Galeri
              <ArrowUpRight size={16} />
            </Link>

          </div>

          {/* GALLERY GRID */}

          {galeri.length === 0 ? (

            <div className="py-16 text-center">

              <Images
                size={40}
                strokeWidth={1}
                className="mx-auto text-black/25"
              />

              <p className="mt-4 text-sm text-black/50">
                Belum ada dokumentasi kegiatan yang diterbitkan.
              </p>

            </div>

          ) : (

            <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-3 md:mt-10 md:grid-cols-4 md:gap-5">

              {galeri.map((foto, index) => {

                const ukuran = [
                  "md:col-span-2 md:row-span-2",
                  "",
                  "",
                  "",
                  "",
                  "md:col-span-2",
                  "",
                  "",
                ];

                return (

                  <Link
                    key={foto.id}
                    href="/galeri"
                    className={`group relative block min-w-0 overflow-hidden bg-[#D9D0C0] ${ukuran[index % ukuran.length]}`}
                  >

                    <div className="aspect-square h-full min-h-[125px] sm:min-h-[160px] md:min-h-[190px]">

                      {foto.gambar ? (

                        <img
                          src={foto.gambar}
                          alt={
                            foto.alt_text ||
                            foto.judul ||
                            "Dokumentasi kegiatan pondok"
                          }
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />

                      ) : (

                        <div className="flex h-full items-center justify-center">

                          <Images
                            size={35}
                            strokeWidth={1}
                            className="text-black/20"
                          />

                        </div>

                      )}

                    </div>

                    {/* IMAGE OVERLAY */}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent opacity-80 transition group-hover:opacity-100" />

                    {/* IMAGE TITLE */}

                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 md:p-5">

                      <span className="text-[7px] font-bold uppercase tracking-[0.12em] text-[#F18B73] sm:text-[8px] sm:tracking-[0.2em] md:text-[9px]">
                        Mansyaul Huda / {String(index + 1).padStart(2, "0")}
                      </span>

                      <h3 className={`${serif} mt-1 line-clamp-2 text-xs font-bold leading-snug text-white sm:text-sm md:text-xl`}>
                        {foto.judul || "Dokumentasi Kegiatan"}
                      </h3>

                    </div>

                    {/* ARROW */}

                    <div className="absolute right-2 top-2 flex h-7 w-7 translate-y-2 items-center justify-center rounded-full bg-white/90 text-[#171713] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:right-3 sm:top-3 sm:h-8 sm:w-8">

                      <ArrowUpRight size={16} />

                    </div>

                  </Link>

                );

              })}

            </div>

          )}

          {/* GALLERY FOOTER */}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-black/10 pt-6 sm:mt-10">

            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-black/40 sm:text-[9px] sm:tracking-[0.2em]">
              Momen dan Kenangan
            </p>

            <Link
              href="/galeri"
              className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4 sm:text-[10px]"
            >
              Jelajahi Galeri
              <ArrowRight size={14} />
            </Link>

          </div>

        </div>

      </section>

      {/* ==========================================
          BOTTOM EDITORIAL BANNER
      ========================================== */}

      <section className="bg-[#171713] px-5 py-12 text-white sm:px-8 md:px-10 md:py-16">

        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>

            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#E56A4F] sm:text-[10px] sm:tracking-[0.25em]">
              Generasi Berilmu
            </p>

            <h2 className={`${serif} mt-2 text-2xl font-bold leading-snug sm:text-3xl md:text-4xl`}>
              <ScrambleText
                text="Ilmu adalah Cahaya Kehidupan."
                duration={1800}
              />
            </h2>

          </div>

          <Link
            href="/psb"
            className="inline-flex items-center justify-center gap-3 self-start bg-[#D94326] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] sm:self-auto sm:text-xs"
          >
            Jelajahi Pondok
            <ArrowUpRight size={16} />
          </Link>

        </div>

      </section>

    </main>
  );
}
