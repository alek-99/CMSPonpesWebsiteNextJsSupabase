
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  BookOpen,
  FileText,
  Info,
} from "lucide-react";

import { periodeAktif, tanggal } from "@/lib/public/util";

const serif = "font-[family-name:var(--font-amiri)]";

export async function generateMetadata(): Promise<Metadata> {
  const p = await periodeAktif();
  const title = p
    ? `Informasi PSB ${p.tahun_ajaran} (${p.nama_periode})`
    : "Informasi Penerimaan Santri Baru (PSB)";
  const description =
    p?.deskripsi ||
    "Informasi jadwal, persyaratan, dan alur pendaftaran santri baru Pondok Pesantren Salafi Mansyaul Huda.";

  return {
    title,
    description,
    alternates: {
      canonical: "/psb",
    },
    openGraph: {
      title,
      description,
      url: "/psb",
      type: "website",
    },
  };
}

export default async function InfoPsb() {
  const p = await periodeAktif();

  return (
    <main className="min-h-screen bg-[#F5F2EA] text-[#171713]">

      {/* HERO */}
      <section className="relative overflow-hidden border-b-[8px] border-[#171713]">
        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 md:px-10 md:pb-24">

          {/* Top label */}
          <div className="flex items-center justify-between border-b border-black/10 pb-4 text-[9px] font-bold uppercase tracking-[0.2em] md:text-[10px]">
            <span className="text-[#D94326]">
              Informasi Pendidikan
            </span>
            <span className="text-black/50">
              Pondok Pesantren Salafi Mansyaul Huda
            </span>
          </div>

          {/* Headline */}
          <div className="relative py-12 md:py-20">
            <h1 className="text-[clamp(4rem,12vw,10rem)] font-black uppercase leading-[0.78] tracking-[-0.085em]">
              PENERIMAAN
              <br />
              <span className="text-[#D94326]">SANTRI BARU.</span>
            </h1>

            <div className="mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <p className="max-w-md text-sm leading-7 text-black/60 md:text-base">
                Wujudkan langkah pertama menuju pendidikan Islam yang
                berlandaskan ilmu, pembentukan akhlak, dan nilai-nilai
                kepesantrenan.
              </p>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D94326] text-white">
                  <GraduationCap size={22} />
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#D94326]">
                    Admission
                  </p>
                  <p className="text-xs font-bold">
                    Penerimaan Santri
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="grid gap-4 border-t border-black/15 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Status Pendaftaran
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                <span
                  className={`h-2 w-2 rounded-full ${
                    p ? "bg-green-600" : "bg-[#D94326]"
                  }`}
                />
                {p ? "Pendaftaran Tersedia" : "Belum Dibuka"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Tahun Ajaran
              </p>
              <p className="mt-2 text-sm font-bold">
                {p?.tahun_ajaran || "Belum tersedia"}
              </p>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                Informasi Resmi
              </p>
              <p className="mt-2 text-sm font-bold">
                Website Pondok Pesantren
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">

        {p ? (
          <div className="grid gap-12 lg:grid-cols-[1.5fr_0.8fr]">

            {/* KIRI: DETAIL PERIODE */}
            <div>
              <div className="mb-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
                  Admission Information
                </p>

                <h2 className={`${serif} mt-3 text-4xl font-bold leading-tight md:text-5xl`}>
                  Informasi Pendaftaran
                </h2>
              </div>

              <div className="border-y border-black/15 py-8">
                <p className="text-xs font-bold uppercase tracking-widest text-black/40">
                  Periode Pendaftaran
                </p>

                <h3 className={`${serif} mt-3 text-3xl font-bold md:text-4xl`}>
                  {p.nama_periode}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#D94326]">
                  Tahun Ajaran {p.tahun_ajaran}
                </p>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <CalendarDays size={19} />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                        Tanggal Mulai
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {tanggal(p.tanggal_mulai)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <Clock3 size={19} />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-black/40">
                        Tanggal Berakhir
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {tanggal(p.tanggal_selesai)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* DESKRIPSI */}
              <div className="py-9">
                <div className="flex items-center gap-3">
                  <BookOpen size={20} className="text-[#D94326]" />
                  <h3 className={`${serif} text-2xl font-bold`}>
                    Tentang Pendaftaran
                  </h3>
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-black/65">
                  {p.deskripsi || "Informasi pendaftaran belum tersedia."}
                </p>
              </div>

              {/* PERSYARATAN */}
              <div className="border-t border-black/15 py-9">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-[#D94326]" />
                  <h3 className={`${serif} text-2xl font-bold`}>
                    Persyaratan Pendaftaran
                  </h3>
                </div>

                {p.persyaratan ? (
                  <div className="mt-5 whitespace-pre-line text-sm leading-8 text-black/65">
                    {p.persyaratan}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-black/50">
                    Persyaratan pendaftaran belum tersedia.
                  </p>
                )}
              </div>
            </div>

            {/* KANAN: CARD PENDAFTARAN */}
            <aside>
              <div className="sticky top-24 bg-[#171713] p-7 text-white md:p-9">

                <div className="flex items-center justify-between border-b border-white/15 pb-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E56A4F]">
                    Registration
                  </span>
                  <GraduationCap size={22} className="text-[#E56A4F]" />
                </div>

                <div className="py-9">
                  <p className="text-xs text-white/45">
                    Penerimaan Santri Baru
                  </p>

                  <h3 className={`${serif} mt-3 text-4xl font-bold leading-tight`}>
                    Mulai Perjalanan Ilmu Anda.
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-white/55">
                    Siapkan diri Anda untuk menjadi bagian dari keluarga
                    besar Pondok Pesantren Salafi Mansyaul Huda.
                  </p>
                </div>

                <div className="border-y border-white/15 py-5">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#E56A4F]">
                    Periode Pendaftaran
                  </p>
                  <p className="mt-2 text-sm font-semibold">
                    {p.tahun_ajaran}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-white/45">
                    {tanggal(p.tanggal_mulai)} -{" "}
                    {tanggal(p.tanggal_selesai)}
                  </p>
                </div>

                <Link
                  href="/psb/daftar"
                  className="mt-7 flex items-center justify-between bg-[#D94326] px-5 py-4 text-xs font-bold uppercase tracking-wider transition hover:bg-[#B8321B]"
                >
                  Daftar Santri Baru
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  href="/psb/cek-status"
                  className="mt-3 flex items-center justify-between border border-white/20 px-5 py-4 text-xs font-bold uppercase tracking-wider transition hover:bg-white/10"
                >
                  Cek Status Pendaftaran
                  <ArrowRight size={16} />
                </Link>

                <p className="mt-6 text-center text-[10px] leading-5 text-white/35">
                  Pastikan seluruh data yang Anda masukkan sesuai dan benar.
                </p>
              </div>

              {/* STATUS CARD */}
              <div className="mt-5 border border-black/10 bg-[#EAE5D9] p-6">
                <div className="flex items-start gap-3">
                  <Info size={19} className="mt-0.5 shrink-0 text-[#D94326]" />
                  <div>
                    <p className="text-xs font-bold">
                      Informasi Pendaftaran
                    </p>
                    <p className="mt-2 text-xs leading-6 text-black/55">
                      Periksa informasi periode dan persyaratan sebelum
                      melakukan pendaftaran.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* BELUM ADA PERIODE */
          <div className="mx-auto max-w-3xl py-12 text-center md:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E9E2D5] text-[#D94326]">
              <CalendarDays size={35} strokeWidth={1.5} />
            </div>

            <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326]">
              Admission Information
            </p>

            <h2 className={`${serif} mt-4 text-4xl font-bold md:text-6xl`}>
              Pendaftaran Belum Dibuka.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-black/55">
              Saat ini belum tersedia periode penerimaan santri baru.
              Silakan kunjungi kembali halaman ini untuk mendapatkan
              informasi terbaru mengenai pendaftaran.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-3 bg-[#171713] px-7 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#D94326]"
              >
                Kembali ke Beranda
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/psb/cek-status"
                className="inline-flex items-center justify-center gap-3 border border-black/20 px-7 py-4 text-xs font-bold uppercase tracking-wider transition hover:bg-black hover:text-white"
              >
                Cek Status Pendaftaran
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      <section className="bg-[#171713] px-5 py-12 text-white md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
              Pondok Pesantren Salafi Mansyaul Huda
            </p>
            <h2 className={`${serif} mt-2 text-3xl font-bold md:text-4xl`}>
              Membangun Generasi Berilmu dan Berakhlak.
            </h2>
          </div>

          <Link
            href="/profil"
            className="inline-flex items-center gap-3 self-start rounded-full bg-[#D94326] px-6 py-3 text-xs font-bold uppercase tracking-wider transition hover:bg-[#B8321B] md:self-auto"
          >
            Tentang Pondok
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

    </main>
  );
}
