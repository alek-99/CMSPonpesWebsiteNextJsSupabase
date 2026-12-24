
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Halaman } from "@/components/public/ui";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";

import {
  ArrowUpRight,
  Images,
  CalendarDays,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Galeri Kegiatan Pondok",
  description:
    "Dokumentasi foto dan album kegiatan santri Pondok Pesantren Salafi Mansyaul Huda.",
  alternates: {
    canonical: "/galeri",
  },
  openGraph: {
    title: "Galeri Kegiatan Pondok Pesantren Mansyaul Huda",
    description:
      "Dokumentasi foto dan album kegiatan santri Pondok Pesantren Salafi Mansyaul Huda.",
    url: "/galeri",
    type: "website",
  },
};

export default async function Galeri() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("galeri_album")
    .select("*")
    .eq("status", "terbit")
    .order("tanggal_kegiatan", { ascending: false });

  const album = await Promise.all(
    (data ?? []).map(async (a) => ({
      ...a,
      cover: await urlGambar(a.cover_key),
    })),
  );

  return (
    // <Halaman judul="Galeri">

      <main className="w-full overflow-hidden bg-[#F5F2EA] text-[#171713]">

        {/* =====================================
            HERO GALERI
        ===================================== */}
        <section className="relative overflow-hidden border-b-[8px] border-[#171713]">

          <div className="absolute right-0 top-0 z-20 h-full w-3 bg-[#D94326] md:w-5" />

          <div className="w-full px-5 pb-12 pt-6 md:px-12 md:pb-16 lg:px-16 xl:px-20">

            {/* TOP INFORMATION */}
            <div className="grid grid-cols-3 border-b border-black/10 pb-4 text-[9px] font-bold uppercase tracking-[0.15em] md:text-[10px] md:tracking-[0.2em]">

              <div>
                <p className="text-[#D94326]">Dokumentasi</p>
                <p className="mt-1 text-black/45">
                  Kegiatan Pondok
                </p>
              </div>

              <div className="text-center">
                <p className="text-[#D94326]">Momen Berharga</p>
                <p className="mt-1 text-black/45">
                  Cerita dan Kenangan
                </p>
              </div>

              <div className="text-right">
                <p className="text-[#D94326]">Mansyaul Huda</p>
                <p className="mt-1 text-black/45">
                  Galeri Pesantren
                </p>
              </div>

            </div>

            {/* HEADLINE */}
            <div className="py-12 md:py-16">

              <p className="text-center text-[10px] font-bold uppercase tracking-[0.35em] text-[#D94326]">
                Cerita Dalam Setiap Momen
              </p>

              <h1 className="mt-5 text-center text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.82] tracking-[-0.085em]">
                GALERI
                <br />
                <span className="text-[#D94326]">
                  KAMI.
                </span>
              </h1>

              <p className="mx-auto mt-7 max-w-xl text-center text-sm leading-7 text-black/55 md:text-base">
                Dokumentasi berbagai kegiatan, aktivitas
                pendidikan, dan momen kebersamaan keluarga
                besar Pondok Pesantren Mansyaul Huda.
              </p>

            </div>

            {/* BOTTOM INFORMATION */}
            <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">
                Pondok Pesantren Mansyaul Huda
              </p>

              <p className="text-xs font-bold uppercase tracking-wider text-[#D94326]">
                Dokumentasi Kegiatan Pesantren
              </p>

            </div>

          </div>
        </section>

        {/* =====================================
            DAFTAR ALBUM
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
                  Dokumentasi Pesantren
                </span>

              </div>

              <h2 className="mt-6 text-3xl font-black uppercase tracking-tight md:text-5xl">
                Album Kegiatan.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">
                Jelajahi berbagai dokumentasi kegiatan dan
                aktivitas Pondok Pesantren Mansyaul Huda.
              </p>

            </div>

            {/* ALBUM COUNTER */}
            <div className="flex items-center gap-3 border-t border-black/10 pt-4 md:border-t-0 md:pt-0">

              <div className="flex h-11 w-11 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                <Images size={21} />
              </div>

              <div>
                <p className="text-2xl font-black tabular-nums">
                  {album.length.toString().padStart(2, "0")}
                </p>

                <p className="text-[9px] font-bold uppercase tracking-widest text-black/45">
                  Album Tersedia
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
                Gagal Memuat Galeri
              </h2>

              <p className="mt-3 text-sm leading-7 text-black/55">
                Dokumentasi kegiatan belum dapat ditampilkan.
                Silakan coba kembali beberapa saat lagi.
              </p>

            </div>

          ) : album.length === 0 ? (

            /* EMPTY STATE */
            <div className="mt-12 border border-dashed border-black/20 bg-white/40 px-6 py-20 text-center">

              <Images
                size={42}
                strokeWidth={1}
                className="mx-auto text-[#D94326]"
              />

              <h2 className="mt-6 text-2xl font-bold">
                Belum Ada Album
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
                Dokumentasi kegiatan Pondok Pesantren
                 Mansyaul Huda akan ditampilkan
                di halaman ini.
              </p>

            </div>

          ) : (

            /* =====================================
               ALBUM GRID
            ===================================== */
            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {album.map((a, index) => (

                <Link
                  key={a.id}
                  href={`/galeri/${a.slug}`}
                  className="group min-w-0"
                >

                  {/* COVER */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#E6DFD2]">

                    {a.cover ? (

                      <Image
                        src={a.cover}
                        alt={a.judul}
                        fill
                        unoptimized
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />

                    ) : (

                      <div className="flex h-full items-center justify-center">
                        <Images
                          size={36}
                          strokeWidth={1}
                          className="text-black/20"
                        />
                      </div>

                    )}

                    {/* ALBUM NUMBER */}
                    <div className="absolute left-4 top-4 bg-[#D94326] px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-white">
                      Album {(index + 1).toString().padStart(2, "0")}
                    </div>

                    {/* ARROW */}
                    <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#D94326] text-white opacity-0 transition duration-300 group-hover:opacity-100">
                      <ArrowUpRight size={19} />
                    </div>

                  </div>

                  {/* ALBUM INFORMATION */}
                  <div className="mt-5">

                    {/* DATE */}
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#D94326]">

                      <CalendarDays size={13} />

                      <span>
                        {a.tanggal_kegiatan
                          ? new Date(a.tanggal_kegiatan).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )
                          : "Dokumentasi Kegiatan"}
                      </span>

                    </div>

                    {/* TITLE */}
                    <h3 className="mt-3 text-xl font-bold leading-snug text-[#171713] transition group-hover:text-[#D94326]">
                      {a.judul}
                    </h3>

                    {/* FOOTER */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 pt-4">

                      <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/40">
                        Pondok Mansyaul Huda
                      </span>

                      <span className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#D94326]">
                        Lihat Album
                        <ArrowUpRight size={14} />
                      </span>

                    </div>

                  </div>

                </Link>

              ))}

            </div>

          )}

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
