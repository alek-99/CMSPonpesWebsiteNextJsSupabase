
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { buildPageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { urlGambar } from "@/lib/public/util";
import ScrambleText from "@/components/public/ScrambleText";

import { ArrowUpRight, Images, CalendarDays } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Galeri Kegiatan Pondok",
  description:
    "Dokumentasi foto dan album kegiatan santri Pondok Pesantren Salafi Mansyaul Huda.",
  path: "/galeri",
});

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
    <main className="w-full overflow-hidden bg-[#F5F2EA] text-[#171713]">
      <section className="relative overflow-hidden border-b-[8px] border-[#171713]">
        <div className="absolute right-0 top-0 z-20 h-full w-2.5 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="w-full px-4 pb-10 pt-5 sm:px-6 md:px-12 md:pb-16 md:pt-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-3 border-b border-black/10 pb-4 text-[8px] font-bold uppercase tracking-[0.1em] sm:text-[9px] sm:tracking-[0.15em] md:text-[10px] md:tracking-[0.2em]">
            <div>
              <p className="text-[#D94326]">Dokumentasi</p>
              <p className="mt-1 text-black/45">Kegiatan Pondok</p>
            </div>
            <div className="text-center">
              <p className="text-[#D94326]">Momen Berharga</p>
              <p className="mt-1 text-black/45">Cerita dan Kenangan</p>
            </div>
            <div className="text-right">
              <p className="text-[#D94326]">Mansyaul Huda</p>
              <p className="mt-1 text-black/45">Galeri Pesantren</p>
            </div>
          </div>

          <div className="py-12 sm:py-14 md:py-16">
            <p className="text-center text-[9px] font-bold uppercase tracking-[0.25em] text-[#D94326] sm:text-[10px] sm:tracking-[0.35em]">
              Cerita Dalam Setiap Momen
            </p>

            <h1 className="mt-5 text-center text-[clamp(3rem,13vw,9rem)] font-black uppercase leading-[0.86] tracking-[-0.085em]">
              <ScrambleText text="GALERI" />
              <br />
              <span className="text-[#D94326]">
                <ScrambleText text="KAMI." />
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-center text-sm leading-7 text-black/55 sm:text-base sm:leading-8">
              Dokumentasi berbagai kegiatan, aktivitas pendidikan, dan momen
              kebersamaan keluarga besar Pondok Pesantren Mansyaul Huda.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-black/45 sm:text-[9px] sm:tracking-[0.2em]">
              Pondok Pesantren Mansyaul Huda
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#D94326]">
              Dokumentasi Kegiatan Pesantren
            </p>
          </div>
        </div>
      </section>

      <section className="w-full px-4 py-14 sm:px-6 sm:py-16 md:px-12 md:py-24 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionLabel nomor="01" label="Dokumentasi Pesantren" />
            <h2 className="mt-5 text-2xl font-black uppercase tracking-tight sm:mt-6 sm:text-3xl md:text-5xl">
              <ScrambleText text="Album Kegiatan." />
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">
              Jelajahi berbagai dokumentasi kegiatan dan aktivitas Pondok
              Pesantren Mansyaul Huda.
            </p>
          </div>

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

        {error ? (
          <div className="mt-10 border border-red-200 bg-white p-6 sm:mt-12 sm:p-8 md:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D94326]">
              System Information
            </p>
            <h2 className="mt-4 text-xl font-bold sm:text-2xl">
              Gagal Memuat Galeri
            </h2>
            <p className="mt-3 text-sm leading-7 text-black/55">
              Dokumentasi kegiatan belum dapat ditampilkan. Silakan coba
              kembali beberapa saat lagi.
            </p>
          </div>
        ) : album.length === 0 ? (
          <div className="mt-10 border border-dashed border-black/20 bg-white/40 px-5 py-16 text-center sm:mt-12 sm:px-6 sm:py-20">
            <Images size={42} strokeWidth={1} className="mx-auto text-[#D94326]" />
            <h2 className="mt-6 text-xl font-bold sm:text-2xl">
              Belum Ada Album
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-black/50">
              Dokumentasi kegiatan Pondok Pesantren Mansyaul Huda akan
              ditampilkan di halaman ini.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:mt-12 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
            {album.map((a, index) => (
              <Link
                key={a.id}
                href={`/galeri/${a.slug}`}
                className="group min-w-0"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#E6DFD2]">
                  {a.cover ? (
                    <Image
                      src={a.cover}
                      alt={a.judul}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Images size={36} strokeWidth={1} className="text-black/20" />
                    </div>
                  )}

                  <div className="absolute left-3 top-3 bg-[#D94326] px-3 py-2 text-[8px] font-bold uppercase tracking-widest text-white sm:left-4 sm:top-4 sm:text-[9px]">
                    Album {(index + 1).toString().padStart(2, "0")}
                  </div>

                  <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#D94326] text-white opacity-100 transition duration-300 sm:bottom-4 sm:right-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100">
                    <ArrowUpRight size={19} />
                  </div>
                </div>

                <div className="mt-4 sm:mt-5">
                  <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-[#D94326] sm:text-[10px]">
                    <CalendarDays size={13} />
                    <span>
                      {a.tanggal_kegiatan
                        ? new Date(a.tanggal_kegiatan).toLocaleDateString(
                            "id-ID",
                            { day: "numeric", month: "long", year: "numeric" },
                          )
                        : "Dokumentasi Kegiatan"}
                    </span>
                  </div>

                  <h3 className="mt-3 break-words text-lg font-bold leading-snug text-[#171713] transition group-hover:text-[#D94326] sm:text-xl">
                    {a.judul}
                  </h3>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/10 pt-4">
                    <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-black/40 sm:text-[9px] sm:tracking-[0.15em]">
                      Pondok Mansyaul Huda
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-[#D94326] sm:text-[10px]">
                      Lihat Album <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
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
