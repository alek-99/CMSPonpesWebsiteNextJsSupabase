
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  GraduationCap,
  Landmark,
  Target,
} from "lucide-react";

const urut = ["identitas", "sambutan", "sejarah", "visi", "misi"];

const backgroundHero = "/images/image.png";
const backgroundCTA = "/images/poto-bersama.png";

const serif = "font-[family-name:var(--font-amiri)]";

const labels: Record<string, string> = {
  identitas: "Identitas",
  sambutan: "Sambutan",
  sejarah: "Sejarah",
  visi: "Visi",
  misi: "Misi",
};

export const metadata: Metadata = {
  title: "Profil Pondok Pesantren",
  description:
    "Mengenal sejarah, visi, misi, sambutan pimpinan, dan identitas resmi Pondok Pesantren Salafi Mansyaul Huda.",
  alternates: {
    canonical: "/profil",
  },
  openGraph: {
    title: "Profil Pondok Pesantren Mansyaul Huda",
    description:
      "Sejarah, visi, misi, sambutan pimpinan, dan identitas resmi Pondok Pesantren Salafi Mansyaul Huda.",
    url: "/profil",
    type: "website",
  },
};

export default async function Profil() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profil_ponpes")
    .select("*");

  const isi = await Promise.all(
    (data ?? [])
      .sort(
        (a, b) =>
          urut.indexOf(a.jenis) - urut.indexOf(b.jenis),
      )
      .map(async (p) => ({
        ...p,
        gambar: await urlGambar(p.gambar_key),
      })),
  );

  const profil = (jenis: string) =>
    isi.find((p) => p.jenis === jenis);

  const identitas = profil("identitas");
  const sambutan = profil("sambutan");
  const sejarah = profil("sejarah");
  const visi = profil("visi");
  const misi = profil("misi");

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">

      {/* =========================================
          HERO PROFIL
      ========================================= */}
      <section className="relative overflow-hidden border-b-[8px] border-[#171713]">

        <div className="absolute right-0 top-0 z-20 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="mx-auto max-w-7xl px-5 pb-12 pt-6 md:px-10 md:pb-16">

          {/* Top information */}
          <div className="grid grid-cols-3 border-b border-black/10 pb-4 text-[9px] font-bold uppercase tracking-[0.15em] md:text-[10px] md:tracking-[0.2em]">
            <div>
              <p className="text-[#D94326]">Tentang Kami</p>
              <p className="mt-1 text-black/45">
                Mengenal Pondok
              </p>
            </div>

            <div className="text-center">
              <p className="text-[#D94326]">Pendidikan Islam</p>
              <p className="mt-1 text-black/45">
                Ilmu dan Akhlak
              </p>
            </div>

            <div className="text-right">
              <p className="text-[#D94326]">Mansyaul Huda</p>
              <p className="mt-1 text-black/45">
                Profil Pesantren
              </p>
            </div>
          </div>

          {/* Headline */}
          <div className="relative z-10 py-12 md:py-16">
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.35em] text-[#D94326]">
              Mengenal Lebih Dekat
            </p>

            <h1 className="mt-5 text-center text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.82] tracking-[-0.085em]">
              TENTANG
              <br />
              <span className="text-[#D94326]">KAMI.</span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-center text-sm leading-7 text-black/55 md:text-base">
              Mengenal identitas, sejarah, serta nilai-nilai pendidikan
              Pondok Pesantren Mansyaul Huda dalam membentuk
              generasi berilmu dan berakhlak mulia.
            </p>
          </div>

          {/* Hero image */}
          <div className="relative mx-auto aspect-[16/8] max-h-[570px] overflow-hidden bg-[#E6DFD2]">
            <Image
              src={backgroundHero}
              alt="Lingkungan Pondok Pesantren Mansyaul Huda"
              fill
              priority
              unoptimized
              className="object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between md:bottom-9 md:left-9 md:right-9">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/75">
                  Pondok Pesantren
                </p>

                <h2 className={`${serif} mt-2 text-2xl font-bold text-white md:text-4xl`}>
                  Mansyaul Huda
                </h2>
              </div>

              <Link
                href="#identitas"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D94326] text-white transition hover:bg-white hover:text-[#171713] md:h-14 md:w-14"
                aria-label="Jelajahi profil"
              >
                <ArrowDownIcon />
              </Link>
            </div>
          </div>

          {/* Bottom information */}
          <div className="mt-6 flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">
              Pondok Pesantren Mansyaul Huda
            </p>

            <Link
              href="/kontak"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Hubungi Kami
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================
          ERROR / EMPTY STATE
      ========================================= */}
      {error ? (
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-10">
          <div className="border border-red-200 bg-white p-8 md:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D94326]">
              System Information
            </p>

            <h2 className={`${serif} mt-4 text-3xl font-bold`}>
              Gagal Memuat Profil
            </h2>

            <p className="mt-3 text-sm leading-7 text-black/55">
              Informasi profil pondok belum dapat ditampilkan.
              Silakan coba kembali beberapa saat lagi.
            </p>
          </div>
        </section>
      ) : isi.length === 0 ? (
        <section className="mx-auto max-w-7xl px-5 py-24 text-center md:px-10">
          <Building2
            size={42}
            strokeWidth={1}
            className="mx-auto text-[#D94326]"
          />

          <h2 className={`${serif} mt-6 text-3xl font-bold`}>
            Profil Belum Tersedia
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-black/50">
            Informasi profil Pondok Pesantren Mansyaul Huda belum diisi.
          </p>
        </section>
      ) : (
        <>
          {/* =====================================
              NAVIGASI PROFIL
          ===================================== */}
          <div className="sticky top-0 z-40 border-b border-black/10 bg-[#F5F2EA]/95 backdrop-blur-md">
            <div className="mx-auto max-w-7xl overflow-x-auto px-5 md:px-10">
              <nav className="flex min-w-max items-center gap-7 py-5 md:gap-10">
                <span className="mr-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#D94326]">
                  Explore
                </span>

                {urut.map((jenis) => {
                  const item = profil(jenis);

                  if (!item) return null;

                  return (
                    <Link
                      key={jenis}
                      href={`#${jenis}`}
                      className="text-xs font-semibold uppercase tracking-wider text-black/45 transition hover:text-[#D94326]"
                    >
                      {labels[jenis]}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* =====================================
              IDENTITAS
          ===================================== */}
          {identitas && (
            <section
              id="identitas"
              className="scroll-mt-20 border-b border-black/10 py-16 md:py-24"
            >
              <div className="mx-auto max-w-7xl px-5 md:px-10">

                <SectionLabel
                  nomor="01"
                  label="Identitas Pondok"
                />

                <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">

                  {/* Image */}
                  <div className="relative aspect-[5/4] overflow-hidden bg-[#E6DFD2]">
                    {identitas.gambar ? (
                      <Image
                        src={identitas.gambar}
                        alt={identitas.judul}
                        fill
                        unoptimized
                        className="object-cover transition duration-700 hover:scale-105"
                      />
                    ) : (
                      <ImagePlaceholder />
                    )}

                    <span className="absolute bottom-5 left-5 bg-[#D94326] px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-white">
                      About The Institution
                    </span>
                  </div>

                  {/* Content */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Mengenal Kami
                    </p>

                    <h2 className={`${serif} mt-5 text-4xl font-bold leading-tight md:text-5xl`}>
                      {identitas.judul}
                    </h2>

                    <div className="my-7 h-1 w-16 bg-[#D94326]" />

                    <p className="whitespace-pre-line text-sm leading-8 text-black/60 md:text-base">
                      {identitas.konten}
                    </p>

                    <div className="mt-9 flex items-center gap-4 border-t border-black/10 pt-6">
                      <div className="flex h-11 w-11 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                        <Landmark size={21} />
                      </div>

                      <div>
                        <p className="text-xs font-bold">
                          Pondok Pesantren
                        </p>
                        <p className="mt-1 text-xs text-black/45">
                          Mansyaul Huda
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* =====================================
              SAMBUTAN PIMPINAN
          ===================================== */}
          {sambutan && (
            <section
              id="sambutan"
              className="scroll-mt-20 border-b border-black/10 bg-[#EBE6DB] py-16 md:py-24"
            >
              <div className="mx-auto max-w-7xl px-5 md:px-10">

                <SectionLabel
                  nomor="02"
                  label="Sambutan Pimpinan"
                />

                <div className="mt-10 grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

                  {/* Portrait */}
                  <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-[#DCD5C8]">
                    {sambutan.gambar ? (
                      <Image
                        src={sambutan.gambar}
                        alt={sambutan.judul}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <ImagePlaceholder />
                    )}

                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6 pt-20">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-white/70">
                        Pimpinan Pondok
                      </p>
                      <p className={`${serif} mt-2 text-2xl font-bold text-white`}>
                        Mansyaul Huda
                      </p>
                    </div>
                  </div>

                  {/* Sambutan content */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Message From Leadership
                    </p>

                    <h2 className={`${serif} mt-5 text-4xl font-bold leading-tight md:text-5xl`}>
                      {sambutan.judul}
                    </h2>

                    <div className="my-7 h-1 w-16 bg-[#D94326]" />

                    <p className="whitespace-pre-line text-sm leading-8 text-black/60 md:text-base">
                      {sambutan.konten}
                    </p>

                    <div className="mt-9 border-t border-black/15 pt-6">
                      <p className="text-xs font-bold uppercase tracking-wider">
                        Pimpinan Pondok Pesantren
                      </p>

                      <p className="mt-2 text-xs text-black/45">
                        Mansyaul Huda
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* =====================================
              SEJARAH
          ===================================== */}
          {sejarah && (
            <section
              id="sejarah"
              className="scroll-mt-20 border-b border-black/10 py-16 md:py-24"
            >
              <div className="mx-auto max-w-7xl px-5 md:px-10">

                <SectionLabel
                  nomor="03"
                  label="Perjalanan Pondok"
                />

                <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-20">

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Our History
                    </p>

                    <h2 className={`${serif} mt-5 text-4xl font-bold leading-tight md:text-5xl`}>
                      {sejarah.judul}
                    </h2>

                    <div className="my-7 h-1 w-16 bg-[#D94326]" />

                    <p className="whitespace-pre-line text-sm leading-8 text-black/60 md:text-base">
                      {sejarah.konten}
                    </p>

                    <div className="mt-9 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#D94326]">
                      <BookOpen size={18} />
                      Perjalanan Pendidikan Islam
                    </div>
                  </div>

                  <div className="relative aspect-[5/4] overflow-hidden bg-[#E6DFD2]">
                    {sejarah.gambar ? (
                      <Image
                        src={sejarah.gambar}
                        alt={sejarah.judul}
                        fill
                        unoptimized
                        className="object-cover transition duration-700 hover:scale-105"
                      />
                    ) : (
                      <ImagePlaceholder />
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* =====================================
              VISI DAN MISI
          ===================================== */}
          {(visi || misi) && (
            <section className="scroll-mt-20 border-b border-black/10 bg-[#EBE6DB] py-16 md:py-24">
              <div className="mx-auto max-w-7xl px-5 md:px-10">

                <SectionLabel
                  nomor="04"
                  label="Arah dan Tujuan Pendidikan"
                />

                <div className="mt-10 max-w-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                    Vision & Mission
                  </p>

                  <h2 className={`${serif} mt-4 text-4xl font-bold md:text-6xl`}>
                    Visi dan Misi.
                  </h2>

                  <p className="mt-5 text-sm leading-7 text-black/55">
                    Landasan dan tujuan yang menjadi pedoman Pondok
                    Pesantren Mansyaul Huda dalam
                    menyelenggarakan pendidikan.
                  </p>
                </div>

                <div className="mt-12 grid gap-8 md:grid-cols-2">

                  {/* VISI */}
                  {visi && (
                    <div
                      id="visi"
                      className="scroll-mt-28 border-t-2 border-[#D94326] bg-[#F5F2EA] p-7 md:p-10"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                          01 / Vision
                        </span>

                        <Target
                          size={25}
                          strokeWidth={1.4}
                          className="text-[#D94326]"
                        />
                      </div>

                      <h3 className={`${serif} mt-8 text-3xl font-bold`}>
                        {visi.judul}
                      </h3>

                      <p className="mt-6 whitespace-pre-line text-sm leading-8 text-black/60">
                        {visi.konten}
                      </p>

                      {visi.gambar && (
                        <div className="relative mt-8 aspect-[5/3] overflow-hidden bg-[#E6DFD2]">
                          <Image
                            src={visi.gambar}
                            alt={visi.judul}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* MISI */}
                  {misi && (
                    <div
                      id="misi"
                      className="scroll-mt-28 border-t-2 border-[#171713] bg-[#F5F2EA] p-7 md:p-10"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                          02 / Mission
                        </span>

                        <GraduationCap
                          size={25}
                          strokeWidth={1.4}
                          className="text-[#D94326]"
                        />
                      </div>

                      <h3 className={`${serif} mt-8 text-3xl font-bold`}>
                        {misi.judul}
                      </h3>

                      <p className="mt-6 whitespace-pre-line text-sm leading-8 text-black/60">
                        {misi.konten}
                      </p>

                      {misi.gambar && (
                        <div className="relative mt-8 aspect-[5/3] overflow-hidden bg-[#E6DFD2]">
                          <Image
                            src={misi.gambar}
                            alt={misi.judul}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* =====================================
              CTA
          ===================================== */}
          <section className="relative overflow-hidden bg-[#171713]">

            <div className="absolute inset-0">
              <Image
                src={backgroundCTA}
                alt="Kegiatan bersama Pondok Pesantren Mansyaul Huda"
                fill
                unoptimized
                className="object-cover opacity-25"
              />

              <div className="absolute inset-0 bg-[#171713]/85" />
            </div>

            <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">

              <div className="max-w-3xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
                  Discover Mansyaul Huda
                </p>

                <h2 className={`${serif} mt-5 text-4xl font-bold leading-tight text-white md:text-6xl`}>
                  Membangun Generasi Berilmu dan Berakhlak.
                </h2>

                <p className="mt-6 max-w-xl text-sm leading-8 text-white/55 md:text-base">
                  Kenali lebih dekat lingkungan pendidikan, kegiatan,
                  dan nilai-nilai yang menjadi bagian dari Pondok
                  Pesantren Mansyaul Huda.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <Link
                    href="/psb"
                    className="inline-flex items-center gap-3 rounded-full bg-[#D94326] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:-translate-y-1 hover:bg-[#B8321B]"
                  >
                    Informasi PSB
                    <ArrowUpRight size={16} />
                  </Link>

                  <Link
                    href="/kontak"
                    className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#171713]"
                  >
                    Hubungi Kami
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

/* =========================================
   SECTION LABEL
========================================= */

function SectionLabel({
  nomor,
  label,
}: {
  nomor: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs font-black tabular-nums text-[#D94326]">
        {nomor}
      </span>

      <span className="h-px w-10 bg-[#D94326]" />

      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
        {label}
      </span>
    </div>
  );
}

/* =========================================
   IMAGE PLACEHOLDER
========================================= */

function ImagePlaceholder() {
  return (
    <div className="flex h-full min-h-48 items-center justify-center">
      <div className="text-center">
        <Building2
          size={35}
          strokeWidth={1}
          className="mx-auto text-black/20"
        />
        <p className="mt-3 text-xs text-black/35">
          Gambar belum tersedia
        </p>
      </div>
    </div>
  );
}

/* =========================================
   ARROW ICON
========================================= */

function ArrowDownIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 13l5 5 5-5" />
      <path d="M12 18V5" />
    </svg>
  );
}
