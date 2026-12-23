
import Link from "next/link";
import { getBeranda } from "@/lib/public/data";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

const tanggal = (t: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(t));

const serif = "font-[family-name:var(--font-amiri)]";

export default async function Beranda() {
  const { periode, sambutan, berita } = await getBeranda();

  const hariIni = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const buka =
    !!periode &&
    hariIni >= periode.tanggal_mulai &&
    hariIni <= periode.tanggal_selesai;

  return (
    <main className="bg-[#F5F2EA] text-[#171713]">

      {/* ==========================================
          HERO EDITORIAL
      ========================================== */}
      <section className="relative min-h-[680px] overflow-hidden border-b-[8px] border-[#171713] bg-[#F5F2EA] md:min-h-[760px]">

        {/* Aksen merah kanan */}
        <div className="absolute right-0 top-0 z-30 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="relative mx-auto flex min-h-[680px] max-w-[1500px] flex-col px-5 pb-10 pt-5 md:min-h-[760px] md:px-12 md:pt-7">

          {/* Top information */}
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

          {/* Main headline */}
          <div className="relative z-10 mt-7 md:mt-5">
            <h1 className="select-none text-center text-[clamp(4rem,13vw,12rem)] font-black uppercase leading-[0.76] tracking-[-0.09em] text-[#171713]">
              ILMU
              <span className="text-[#D94326]">&</span>
              ADAB
            </h1>

            <p className="mt-5 text-center text-[9px] font-bold uppercase tracking-[0.35em] text-black/55 md:mt-7 md:text-xs">
              Pondok Pesantren Salafi Mansyaul Huda
            </p>
          </div>

          {/* Main visual */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[390px] w-full -translate-x-1/2 md:h-[510px] md:w-[65%]">

            {/* Foto utama */}
            <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center">
              <img
                src="/images/poto-bersama.png"
                alt="Pondok Pesantren Salafi Mansyaul Huda"
                className="h-full w-full object-contain object-bottom"
              />
            </div>

            {/* Decorative circle */}
            <div className="absolute bottom-0 left-1/2 -z-10 h-[280px] w-[280px] -translate-x-1/2 rounded-full bg-[#E8DFCF] md:h-[440px] md:w-[440px]" />
          </div>

          {/* Left editorial text */}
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

          {/* Right PSB card */}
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

          {/* Mobile information */}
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

          {/* Desktop CTA */}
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
                  <Link
                    href={`/berita/${b.slug}`}
                    className="group block"
                  >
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
