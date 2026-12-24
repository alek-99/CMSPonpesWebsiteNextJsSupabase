
import type { Metadata } from "next";
import Link from "next/link";
import { getBeranda, getGaleriBeranda, getPengaturan } from "@/lib/public/data";
import { DEFAULT_DESCRIPTION, getSiteUrl, SITE_NAME } from "@/lib/seo";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Images,
  Camera,
} from "lucide-react";

const tanggal = (t: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(t));

const serif = "font-[family-name:var(--font-amiri)]";

export async function generateMetadata(): Promise<Metadata> {
  const pengaturan = await getPengaturan();
  const title =
    pengaturan.seo_title ||
    `${pengaturan.nama_pondok || SITE_NAME} — Pendidikan Islam Salafi, Ilmu & Adab`;
  const description =
    pengaturan.seo_description ||
    pengaturan.deskripsi_singkat ||
    DEFAULT_DESCRIPTION;

  return {
    title,
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title,
      description,
      url: "/",
      type: "website",
      locale: "id_ID",
    },
  };
}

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
        ...(pengaturan.alamat ? { address: pengaturan.alamat } : {}),
        ...(pengaturan.email_kontak ? { email: pengaturan.email_kontak } : {}),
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
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  const hariIni = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const buka =
    !!periode &&
    hariIni >= periode.tanggal_mulai &&
    hariIni <= periode.tanggal_selesai;

  return (
    <main className="bg-[#F5F2EA] text-[#171713]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ==========================================
          HERO EDITORIAL
      ========================================== */}
      <section className="relative min-h-[680px] overflow-hidden border-b-[8px] border-[#171713] bg-[#F5F2EA] md:min-h-[760px]">

        <div className="absolute right-0 top-0 z-30 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="relative mx-auto flex min-h-[680px] max-w-[1500px] flex-col px-5 pb-10 pt-5 md:min-h-[760px] md:px-12 md:pt-7">

          <div className="relative z-20 grid grid-cols-3 border-b border-black/10 pb-4 text-[8px] font-bold uppercase tracking-[0.12em] md:text-[10px] md:tracking-[0.18em]">
            <div>
              <p className="text-[#D94326]">Menuntut Ilmu</p>
              <p className="mt-1 text-black/60">Membangun Generasi</p>
            </div>

            <div className="text-center">
              <p className="text-[#D94326]">Berilmu</p>
              <p className="mt-1 text-black/60">Berakhlakul Karimah</p>
            </div>

            <div className="text-right">
              <p className="text-[#D94326]">Masa Depan</p>
              <p className="mt-1 text-black/60">Generasi Islami</p>
            </div>
          </div>

          <div className="relative z-10 mt-7 md:mt-5">
            <h1 className="select-none text-center text-[clamp(4rem,13vw,12rem)] font-black uppercase leading-[0.76] tracking-[-0.09em] text-[#171713]">
              ILMU<span className="text-[#D94326]">&</span>ADAB
            </h1>

            <p className="mt-5 text-center text-[9px] font-bold uppercase tracking-[0.35em] text-black/55 md:mt-7 md:text-xs">
              Pondok Pesantren Mansyaul Huda
            </p>
          </div>

          <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[390px] w-full -translate-x-1/2 md:h-[510px] md:w-[65%]">
            <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center">
              <img
                src="/images/poto-bersama.png"
                alt="Pondok Pesantren Mansyaul Huda"
                className="h-full w-full object-contain object-bottom"
              />
            </div>

            <div className="absolute bottom-0 left-1/2 -z-10 h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-[#E8DFCF] md:h-[440px] md:w-[440px]" />
          </div>

          <div className="absolute left-5 top-[43%] z-20 hidden max-w-[170px] lg:block xl:left-12">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#D94326]">
              Pendidikan Islam
            </p>

            <p className="mt-3 text-xs leading-6 text-black/65">
              Membentuk generasi yang memahami ilmu agama, menjaga akhlak,
              dan memberikan manfaat bagi masyarakat.
            </p>

            <Link
              href="/profil"
              className="pointer-events-auto mt-5 inline-flex items-center gap-2 border-b border-[#D94326] pb-1 text-[10px] font-bold uppercase tracking-wider transition hover:text-[#D94326]"
            >
              Kenali Pondok
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="absolute right-8 top-[42%] z-20 hidden w-[180px] rotate-2 border border-black/10 bg-white/90 p-3 shadow-xl backdrop-blur-sm transition hover:rotate-0 lg:block xl:right-16 xl:w-[210px]">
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
                href={buka ? "/psb/daftar" : "/psb"}
                className="pointer-events-auto mt-3 flex items-center justify-between bg-[#171713] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-white transition hover:bg-[#D94326]"
              >
                Lihat Informasi
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          <div className="relative z-20 mt-auto flex flex-col items-center gap-4 pt-[280px] lg:hidden">
            <p className="max-w-xs text-center text-xs leading-6 text-black/65">
              Membentuk generasi berilmu, berakhlakul karimah, dan bermanfaat
              bagi umat.
            </p>

            <div className="flex w-full max-w-sm gap-2">
              <Link
                href={buka ? "/psb/daftar" : "/psb"}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D94326] px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B]"
              >
                {buka ? "Daftar Santri" : "Informasi PSB"}
                <ArrowUpRight size={14} />
              </Link>

              <Link
                href="/profil"
                className="flex flex-1 items-center justify-center rounded-full border border-black/30 px-4 py-3 text-[10px] font-bold uppercase tracking-wider transition hover:bg-black hover:text-white"
              >
                Profil Pondok
              </Link>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 lg:flex">
            <Link
              href={buka ? "/psb/daftar" : "/psb"}
              className="inline-flex items-center gap-2 rounded-full bg-[#D94326] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#B8321B]"
            >
              {buka ? "Daftar Santri Baru" : "Informasi PSB"}
              <ArrowUpRight size={15} />
            </Link>

            <Link
              href="/profil"
              className="inline-flex items-center gap-2 rounded-full border border-black/30 bg-white/30 px-6 py-3 text-[10px] font-bold uppercase tracking-wider transition hover:bg-black hover:text-white"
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
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[1fr_2fr] md:items-center md:px-10 md:py-24">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
                Mengenal Kami
              </p>

              <h2 className={`${serif} mt-3 text-4xl font-bold leading-tight md:text-5xl`}>
                Sambutan
                <br />
                Pondok Pesantren
              </h2>

              <div className="mt-5 h-1 w-16 bg-[#D94326]" />
            </div>

            <div>
              <h3 className={`${serif} text-2xl font-bold md:text-3xl`}>
                {sambutan.judul}
              </h3>

              <p className="mt-5 line-clamp-6 whitespace-pre-line text-sm leading-8 text-black/65 md:text-base">
                {sambutan.konten}
              </p>

              <Link
                href="/profil"
                className="mt-7 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-5"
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
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-10 md:py-24">

          <div className="flex flex-col justify-between gap-5 border-b border-black/15 pb-7 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
                Kabar dan Aktivitas
              </p>

              <h2 className={`${serif} mt-2 text-4xl font-bold md:text-5xl`}>
                Berita Terbaru
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Cerita dan kegiatan dari keluarga besar pondok pesantren.
              </p>
            </div>

            <Link
              href="/berita"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Semua Berita
              <ArrowUpRight size={16} />
            </Link>
          </div>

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
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {berita.map((b, index) => (
                <article key={b.id}>
                  <Link href={`/berita/${b.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E6DFD2]">
                      {b.gambar ? (
                        <img
                          src={b.gambar}
                          alt={b.gambar_alt ?? b.judul}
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

                      <span className="absolute left-4 top-4 bg-[#D94326] px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-white">
                        Berita 0{index + 1}
                      </span>
                    </div>

                    {b.diterbitkan_pada && (
                      <p className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#D94326]">
                        <CalendarDays size={13} />
                        {tanggal(b.diterbitkan_pada)}
                      </p>
                    )}

                    <h3 className={`${serif} mt-2 text-2xl font-bold leading-snug transition group-hover:text-[#D94326]`}>
                      {b.judul}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-7 text-black/55">
                      {b.ringkasan}
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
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
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-10 md:py-24">

          <div className="flex flex-col justify-between gap-5 border-b border-black/15 pb-7 md:flex-row md:items-end">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
                <Camera size={14} />
                Dokumentasi Kegiatan
              </p>

              <h2 className={`${serif} mt-2 text-4xl font-bold md:text-5xl`}>
                Cerita Dalam Gambar
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-7 text-black/55">
                Mengabadikan berbagai momen, aktivitas, dan perjalanan
                pendidikan keluarga besar Pondok Pesantren Mansyaul Huda.
              </p>
            </div>

            <Link
              href="/galeri"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Lihat Semua Galeri
              <ArrowUpRight size={16} />
            </Link>
          </div>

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
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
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
                    className={`group relative block overflow-hidden bg-[#D9D0C0] ${
                      ukuran[index % ukuran.length]
                    }`}
                  >
                    <div className="aspect-square h-full min-h-[145px] md:min-h-[190px]">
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

                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent opacity-80 transition group-hover:opacity-100" />

                    <div className="absolute inset-x-0 bottom-0 p-3 md:p-5">
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#F18B73] md:text-[9px]">
                        Mansyaul Huda / 0{index + 1}
                      </span>

                      <h3 className={`${serif} mt-1 line-clamp-2 text-sm font-bold leading-snug text-white md:text-xl`}>
                        {foto.judul || "Dokumentasi Kegiatan"}
                      </h3>
                    </div>

                    <div className="absolute right-3 top-3 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-white/90 text-[#171713] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight size={16} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-10 flex items-center justify-between border-t border-black/10 pt-6">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
              Momen dan Kenangan
            </p>

            <Link
              href="/galeri"
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#D94326] hover:gap-4"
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
      <section className="bg-[#171713] px-5 py-12 text-white md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
              Generasi Berilmu
            </p>

            <h2 className={`${serif} mt-2 text-3xl font-bold md:text-4xl`}>
              Ilmu adalah Cahaya Kehidupan.
            </h2>
          </div>

          <Link
            href="/psb"
            className="inline-flex items-center justify-center gap-3 self-start rounded-full bg-[#D94326] px-6 py-3 text-xs font-bold uppercase tracking-wider transition hover:bg-[#B8321B] md:self-auto"
          >
            Jelajahi Pondok
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

    </main>
  );
}
