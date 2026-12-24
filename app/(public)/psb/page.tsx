
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  GraduationCap,
  BookOpen,
  FileText,
  Info,
  CheckCircle2,
} from "lucide-react";

import { buildPageMetadata } from "@/lib/seo";
import { periodeAktif, tanggal } from "@/lib/public/util";
import ScrambleText from "@/components/public/ScrambleText";

const serif = "font-[family-name:var(--font-amiri)]";

/* ==========================================
   SEO METADATA
========================================== */

export async function generateMetadata(): Promise<Metadata> {
  const p = await periodeAktif();

  const title = p
    ? `Informasi PSB ${p.tahun_ajaran} (${p.nama_periode})`
    : "Informasi Penerimaan Santri Baru (PSB)";

  const description =
    p?.deskripsi ||
    "Informasi jadwal, persyaratan, dan alur pendaftaran santri baru Pondok Pesantren Salafi Mansyaul Huda.";

  return buildPageMetadata({
    title,
    description,
    path: "/psb",
  });
}

/* ==========================================
   MAIN PAGE
========================================== */

export default async function InfoPsb() {
  const p = await periodeAktif();

  return (
    <main className="min-h-screen overflow-hidden bg-[#F5F2EA] text-[#171713]">

      {/* ==========================================
          HERO EDITORIAL
      ========================================== */}

      <section className="relative isolate overflow-hidden border-b-[6px] border-[#171713] sm:border-b-[8px]">

        {/* RIGHT ACCENT */}

        <div className="absolute right-0 top-0 z-20 h-full w-2 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-5 sm:px-8 sm:pb-16 sm:pt-7 md:px-10 md:pb-20">

          {/* TOP INFORMATION */}

          <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-4 text-[8px] font-bold uppercase tracking-[0.12em] sm:text-[9px] sm:tracking-[0.18em] md:text-[10px]">

            <div>
              <p className="text-[#D94326]">
                Informasi Pendidikan
              </p>

              <p className="mt-1 text-black/45">
                Admission Information
              </p>
            </div>

            <div className="max-w-[48%] text-right text-black/50">
              Pondok Pesantren Salafi Mansyaul Huda
            </div>

          </div>

          {/* MAIN HEADING */}

          <div className="relative py-12 sm:py-16 md:py-20">

            <div className="absolute right-0 top-8 hidden h-24 w-24 rounded-full border border-[#D94326]/20 md:block" />

            <p className="mb-5 text-[9px] font-bold uppercase tracking-[0.25em] text-[#D94326] sm:text-[10px]">
              Pendaftaran Tahun Ajaran {p?.tahun_ajaran || "Terbaru"}
            </p>

            <h1 className="flex flex-col text-[clamp(3rem,11.5vw,9.5rem)] font-black uppercase leading-[0.83] tracking-[-0.085em]">

              <ScrambleText
                text="PENERIMAAN"
                duration={1500}
                className="block"
              />

              <ScrambleText
                text="SANTRI BARU."
                duration={1900}
                className="block text-[#D94326]"
              />

            </h1>

            {/* DESCRIPTION */}

            <div className="mt-8 flex flex-col justify-between gap-7 border-t border-black/10 pt-6 sm:mt-10 md:flex-row md:items-end">

              <p className="max-w-xl text-xs leading-7 text-black/60 sm:text-sm sm:leading-8 md:text-base">
                Wujudkan langkah pertama menuju pendidikan Islam
                yang berlandaskan ilmu, pembentukan akhlak,
                dan nilai-nilai kepesantrenan.
              </p>

              <div className="flex shrink-0 items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center bg-[#D94326] text-white sm:h-12 sm:w-12">
                  <GraduationCap size={23} />
                </div>

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#D94326]">
                    Admission
                  </p>

                  <p className="mt-1 text-xs font-bold sm:text-sm">
                    Penerimaan Santri
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* STATUS INFORMATION */}

          <div className="grid grid-cols-1 gap-5 border-t border-black/15 pt-6 sm:grid-cols-3 sm:gap-4">

            {/* STATUS */}

            <div>

              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Status Pendaftaran
              </p>

              <p className="mt-2 flex items-center gap-2 text-xs font-bold sm:text-sm">

                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    p ? "bg-green-600" : "bg-[#D94326]"
                  }`}
                />

                {p ? "Pendaftaran Tersedia" : "Belum Dibuka"}

              </p>

            </div>

            {/* ACADEMIC YEAR */}

            <div>

              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Tahun Ajaran
              </p>

              <p className="mt-2 text-xs font-bold sm:text-sm">
                {p?.tahun_ajaran || "Belum tersedia"}
              </p>

            </div>

            {/* OFFICIAL INFORMATION */}

            <div>

              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Informasi Resmi
              </p>

              <p className="mt-2 text-xs font-bold sm:text-sm">
                Website Pondok Pesantren
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 md:px-10 md:py-24">

        {p ? (

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_0.8fr] lg:gap-14">

            {/* ==========================================
                LEFT CONTENT
            ========================================== */}

            <div className="min-w-0">

              {/* SECTION TITLE */}

              <div className="mb-8">

                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.25em]">
                  Admission Information
                </p>

                <h2 className={`${serif} mt-3 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl`}>
                  <ScrambleText
                    text="Informasi Pendaftaran"
                    duration={1500}
                  />
                </h2>

              </div>

              {/* ==========================================
                  REGISTRATION PERIOD
              ========================================== */}

              <div className="border-y border-black/15 py-7 sm:py-8">

                <p className="text-[9px] font-bold uppercase tracking-widest text-black/40 sm:text-xs">
                  Periode Pendaftaran
                </p>

                <h3 className={`${serif} mt-3 text-2xl font-bold leading-tight sm:text-3xl md:text-4xl`}>
                  <ScrambleText
                    text={p.nama_periode}
                    duration={1300}
                  />
                </h3>

                <p className="mt-2 text-xs font-semibold text-[#D94326] sm:text-sm">
                  Tahun Ajaran {p.tahun_ajaran}
                </p>

                {/* DATE GRID */}

                <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">

                  {/* START DATE */}

                  <div className="flex items-start gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326] sm:h-11 sm:w-11">
                      <CalendarDays size={19} />
                    </div>

                    <div className="min-w-0">

                      <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                        Tanggal Mulai
                      </p>

                      <p className="mt-1 text-xs font-semibold leading-6 sm:text-sm">
                        {tanggal(p.tanggal_mulai)}
                      </p>

                    </div>

                  </div>

                  {/* END DATE */}

                  <div className="flex items-start gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326] sm:h-11 sm:w-11">
                      <Clock3 size={19} />
                    </div>

                    <div className="min-w-0">

                      <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                        Tanggal Berakhir
                      </p>

                      <p className="mt-1 text-xs font-semibold leading-6 sm:text-sm">
                        {tanggal(p.tanggal_selesai)}
                      </p>

                    </div>

                  </div>

                </div>

              </div>

              {/* ==========================================
                  DESCRIPTION
              ========================================== */}

              <div className="border-b border-black/15 py-8 sm:py-9">

                <div className="flex items-center gap-3">

                  <BookOpen
                    size={20}
                    className="shrink-0 text-[#D94326]"
                  />

                  <h3 className={`${serif} text-xl font-bold sm:text-2xl`}>
                    <ScrambleText
                      text="Tentang Pendaftaran"
                      duration={1400}
                    />
                  </h3>

                </div>

                <p className="mt-5 whitespace-pre-line break-words text-xs leading-8 text-black/65 sm:text-sm">
                  {p.deskripsi || "Informasi pendaftaran belum tersedia."}
                </p>

              </div>

              {/* ==========================================
                  REQUIREMENTS
              ========================================== */}

              <div className="border-b border-black/15 py-8 sm:py-9">

                <div className="flex items-center gap-3">

                  <FileText
                    size={20}
                    className="shrink-0 text-[#D94326]"
                  />

                  <h3 className={`${serif} text-xl font-bold sm:text-2xl`}>
                    <ScrambleText
                      text="Persyaratan Pendaftaran"
                      duration={1600}
                    />
                  </h3>

                </div>

                {p.persyaratan ? (

                  <div className="mt-5 whitespace-pre-line break-words text-xs leading-8 text-black/65 sm:text-sm">
                    {p.persyaratan}
                  </div>

                ) : (

                  <p className="mt-5 text-xs leading-7 text-black/50 sm:text-sm">
                    Persyaratan pendaftaran belum tersedia.
                  </p>

                )}

              </div>

              {/* ==========================================
                  ADDITIONAL INFORMATION
              ========================================== */}

              <div className="mt-8 flex items-start gap-3 border border-black/10 bg-[#EAE5D9] p-4 sm:p-5">

                <Info
                  size={19}
                  className="mt-0.5 shrink-0 text-[#D94326]"
                />

                <div>

                  <p className="text-xs font-bold">
                    Perhatikan Informasi Pendaftaran
                  </p>

                  <p className="mt-2 text-xs leading-7 text-black/55">
                    Silakan membaca seluruh informasi dan persyaratan
                    sebelum melakukan pendaftaran. Pastikan dokumen
                    dan data yang disiapkan sudah sesuai.
                  </p>

                </div>

              </div>

            </div>

            {/* ==========================================
                RIGHT SIDEBAR
            ========================================== */}

            <aside className="min-w-0">

              {/* REGISTRATION CARD */}

              <div className="bg-[#171713] p-5 text-white sm:p-7 md:p-9 lg:sticky lg:top-24">

                {/* CARD HEADER */}

                <div className="flex items-center justify-between border-b border-white/15 pb-5">

                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#E56A4F] sm:text-[10px]">
                    Registration
                  </span>

                  <GraduationCap
                    size={22}
                    className="text-[#E56A4F]"
                  />

                </div>

                {/* CARD CONTENT */}

                <div className="py-7 sm:py-9">

                  <p className="text-xs text-white/45">
                    Penerimaan Santri Baru
                  </p>

                  <h3 className={`${serif} mt-3 text-3xl font-bold leading-tight sm:text-4xl`}>
                    <ScrambleText
                      text="Mulai Perjalanan Ilmu Anda."
                      duration={1700}
                    />
                  </h3>

                  <p className="mt-5 text-xs leading-7 text-white/55 sm:text-sm">
                    Siapkan diri Anda untuk menjadi bagian dari
                    keluarga besar Pondok Pesantren Salafi Mansyaul Huda.
                  </p>

                </div>

                {/* PERIOD */}

                <div className="border-y border-white/15 py-5">

                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#E56A4F]">
                    Periode Pendaftaran
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    {p.tahun_ajaran}
                  </p>

                  <p className="mt-1 text-[11px] leading-6 text-white/45 sm:text-xs">
                    {tanggal(p.tanggal_mulai)} -{" "}
                    {tanggal(p.tanggal_selesai)}
                  </p>

                </div>

                {/* REGISTER BUTTON */}

                <Link
                  href="/psb/daftar"
                  className="mt-6 flex min-h-12 items-center justify-between gap-3 bg-[#D94326] px-4 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] sm:px-5 sm:text-xs"
                >

                  <span>Daftar Santri Baru</span>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0"
                  />

                </Link>

                {/* CHECK STATUS */}

                <Link
                  href="/psb/cek-status"
                  className="mt-3 flex min-h-12 items-center justify-between gap-3 border border-white/20 px-4 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-white/10 sm:px-5 sm:text-xs"
                >

                  <span>Cek Status Pendaftaran</span>

                  <ArrowRight
                    size={16}
                    className="shrink-0"
                  />

                </Link>

                <p className="mt-6 text-center text-[9px] leading-5 text-white/35 sm:text-[10px]">
                  Pastikan seluruh data yang Anda masukkan sesuai dan benar.
                </p>

              </div>

              {/* STATUS CARD */}

              <div className="mt-4 border border-black/10 bg-[#EAE5D9] p-5 sm:mt-5 sm:p-6">

                <div className="flex items-start gap-3">

                  <Info
                    size={19}
                    className="mt-0.5 shrink-0 text-[#D94326]"
                  />

                  <div>

                    <p className="text-xs font-bold">
                      Informasi Pendaftaran
                    </p>

                    <p className="mt-2 text-xs leading-6 text-black/55">
                      Periksa informasi periode dan persyaratan
                      sebelum melakukan pendaftaran.
                    </p>

                  </div>

                </div>

              </div>

            </aside>

          </div>

        ) : (

          /* ==========================================
              NO ACTIVE PERIOD
          ========================================== */

          <div className="mx-auto max-w-3xl py-10 text-center sm:py-16 md:py-20">

            <div className="mx-auto flex h-16 w-16 items-center justify-center bg-[#E9E2D5] text-[#D94326] sm:h-20 sm:w-20">

              <CalendarDays
                size={35}
                strokeWidth={1.5}
              />

            </div>

            <p className="mt-8 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.25em]">
              Admission Information
            </p>

            <h2 className={`${serif} mt-4 text-3xl font-bold leading-tight sm:text-4xl md:text-6xl`}>
              <ScrambleText
                text="Pendaftaran Belum Dibuka."
                duration={1800}
              />
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-xs leading-8 text-black/55 sm:text-sm">
              Saat ini belum tersedia periode penerimaan santri baru.
              Silakan kunjungi kembali halaman ini untuk mendapatkan
              informasi terbaru mengenai pendaftaran.
            </p>

            {/* ACTION BUTTONS */}

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">

              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#D94326] sm:px-7 sm:text-xs"
              >

                Kembali ke Beranda

                <ArrowRight size={16} />

              </Link>

              <Link
                href="/psb/cek-status"
                className="inline-flex min-h-12 items-center justify-center gap-3 border border-black/20 px-6 py-4 text-[10px] font-bold uppercase tracking-wider transition hover:bg-black hover:text-white sm:px-7 sm:text-xs"
              >

                Cek Status Pendaftaran

                <ArrowUpRight size={16} />

              </Link>

            </div>

          </div>

        )}

      </section>

      {/* ==========================================
          BOTTOM EDITORIAL BANNER
      ========================================== */}

      <section className="bg-[#171713] px-5 py-12 text-white sm:px-8 md:px-10 md:py-16">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>

            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#E56A4F] sm:text-[10px] sm:tracking-[0.25em]">
              Pondok Pesantren Salafi Mansyaul Huda
            </p>

            <h2 className={`${serif} mt-2 text-2xl font-bold leading-snug sm:text-3xl md:text-4xl`}>
              <ScrambleText
                text="Membangun Generasi Berilmu dan Berakhlak."
                duration={1800}
              />
            </h2>

          </div>

          <Link
            href="/profil"
            className="inline-flex min-h-12 items-center justify-center gap-3 self-start bg-[#D94326] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B8321B] sm:self-auto sm:text-xs"
          >

            Tentang Pondok

            <ArrowUpRight size={16} />

          </Link>

        </div>

      </section>

    </main>
  );
}
