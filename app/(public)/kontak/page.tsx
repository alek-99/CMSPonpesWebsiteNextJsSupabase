
import type { Metadata } from "next";
import Link from "next/link";

import { getPengaturan } from "@/lib/public/data";
import FormKontak from "./form";

import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  ArrowRight,
  MessageCircle,
  Clock,
  Navigation,
} from "lucide-react";

const nomorWhatsapp = (nomor: string) =>
  nomor.replace(/\D/g, "");

export const metadata: Metadata = {
  title: "Kontak & Lokasi Pondok",
  description:
    "Hubungi Pondok Pesantren Salafi Mansyaul Huda melalui WhatsApp, email, peta lokasi, atau formulir pesan resmi.",
  alternates: {
    canonical: "/kontak",
  },
  openGraph: {
    title: "Kontak Pondok Pesantren Mansyaul Huda",
    description:
      "Hubungi Pondok Pesantren Salafi Mansyaul Huda melalui WhatsApp, email, peta lokasi, atau formulir pesan resmi.",
    url: "/kontak",
    type: "website",
  },
};

export default async function Kontak() {
  const d = await getPengaturan();

  const mapsValid = d.maps_embed_url?.startsWith(
    "https://www.google.com/maps/embed",
  );

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">

      {/* =====================================
          HERO
      ===================================== */}
      <section className="relative border-b-[8px] border-[#171713]">

        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326] md:w-5" />

        <div className="mx-auto max-w-7xl px-5 pb-14 pt-6 md:px-10 md:pb-20">

          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
              Contact & Information
            </p>

            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
              Mansyaul Huda
            </p>
          </div>

          {/* Headline */}
          <div className="py-14 md:py-20">

            <p className="text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#D94326]">
              Kami Siap Membantu Anda
            </p>

            <h1 className="mt-5 text-center text-[clamp(3.5rem,10vw,8.5rem)] font-black uppercase leading-[0.82] tracking-[-0.085em]">
              LET'S
              <br />
              <span className="text-[#D94326]">TALK.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-xl text-center text-sm leading-8 text-black/55 md:text-base">
              Punya pertanyaan mengenai Pondok Pesantren 
              Mansyaul Huda? Silakan hubungi kami atau kirimkan
              pesan melalui formulir berikut.
            </p>
          </div>

          {/* Bottom information */}
          <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
              Kami senang dapat terhubung dengan Anda
            </p>

            <Link
              href="#form-kontak"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Kirim Pesan
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          CONTACT INFORMATION
      ===================================== */}
      <section className="border-b border-black/10 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-10">

          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

            {/* LEFT: Information */}
            <div>

              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-[#D94326]">
                  01
                </span>
                <span className="h-px w-10 bg-[#D94326]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  Contact Information
                </span>
              </div>

              <h2 className="mt-8 text-3xl font-black uppercase leading-tight tracking-tight md:text-4xl">
                Temukan
                <br />
                <span className="text-[#D94326]">Kami Di Sini.</span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-8 text-black/55">
                Silakan hubungi pengelola pondok untuk mendapatkan
                informasi lebih lanjut mengenai pendidikan,
                kegiatan, maupun penerimaan santri baru.
              </p>

              <div className="mt-10 space-y-0">

                {/* Address */}
                {d.alamat && (
                  <div className="flex gap-5 border-t border-black/10 py-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <MapPin size={20} />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        Alamat Pondok
                      </p>

                      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-black/65">
                        {d.alamat}
                      </p>

                      {mapsValid && (
                        <a
                          href="https://www.google.com/maps"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#D94326] hover:underline"
                        >
                          Lihat lokasi
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* WhatsApp */}
                {d.nomor_whatsapp && (
                  <div className="flex gap-5 border-t border-black/10 py-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <MessageCircle size={20} />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        WhatsApp
                      </p>

                      <p className="mt-2 text-sm text-black/65">
                        {d.nomor_whatsapp}
                      </p>

                      <a
                        href={`https://wa.me/${nomorWhatsapp(d.nomor_whatsapp)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#D94326] hover:underline"
                      >
                        Hubungi WhatsApp
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                )}

                {/* Email */}
                {d.email_kontak && (
                  <div className="flex gap-5 border-y border-black/10 py-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
                      <Mail size={20} />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        Email
                      </p>

                      <p className="mt-2 break-all text-sm text-black/65">
                        {d.email_kontak}
                      </p>

                      <a
                        href={`mailto:${d.email_kontak}`}
                        className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#D94326] hover:underline"
                      >
                        Kirim Email
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                )}

              </div>

              {/* WhatsApp CTA */}
              {d.nomor_whatsapp && (
                <a
                  href={`https://wa.me/${nomorWhatsapp(d.nomor_whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 flex items-center justify-between bg-[#171713] px-5 py-5 text-white transition hover:bg-[#D94326]"
                >
                  <div className="flex items-center gap-4">
                    <MessageCircle size={23} />

                    <div>
                      <p className="text-xs font-bold">
                        Butuh Informasi Cepat?
                      </p>
                      <p className="mt-1 text-[10px] text-white/55">
                        Hubungi kami melalui WhatsApp
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight size={19} />
                </a>
              )}
            </div>

            {/* RIGHT: Contact form */}
            <div
              id="form-kontak"
              className="scroll-mt-24 bg-[#EBE6DB] p-6 md:p-10"
            >

              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-[#D94326]">
                  02
                </span>

                <span className="h-px w-10 bg-[#D94326]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  Send Us A Message
                </span>
              </div>

              <h2 className="mt-7 text-3xl font-black uppercase tracking-tight md:text-4xl">
                Kirim
                <br />
                <span className="text-[#D94326]">Pesan Anda.</span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-black/50">
                Isi formulir berikut dengan informasi yang benar.
                Tim kami akan menerima pesan Anda.
              </p>

              <div className="mt-9">
                <FormKontak />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================
          GOOGLE MAPS
      ===================================== */}
      {mapsValid && (
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-5 md:px-10">

            <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                  Find Our Location
                </p>

                <h2 className="mt-3 text-3xl font-black uppercase tracking-tight md:text-4xl">
                  Lokasi Pondok.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-7 text-black/50">
                Kunjungi lokasi Pondok Pesantren Mansyaul Huda
                melalui peta berikut.
              </p>
            </div>

            <div className="relative overflow-hidden border border-black/10 bg-[#E9E2D5] p-2">
              <iframe
                src={d.maps_embed_url!}
                title="Lokasi Pondok Pesantren Mansyaul Huda"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[350px] w-full border-0 md:h-[480px]"
              />
            </div>

          </div>
        </section>
      )}

      {/* =====================================
          BOTTOM CTA
      ===================================== */}
      <section className="relative overflow-hidden bg-[#171713]">
        <div className="absolute right-0 top-0 h-full w-3 bg-[#D94326]" />

        <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
            Mansyaul Huda
          </p>

          <div className="mt-7 flex flex-col justify-between gap-8 md:flex-row md:items-end">

            <h2 className="max-w-2xl text-3xl font-black uppercase leading-tight tracking-tight text-white md:text-5xl">
              Mari Terhubung dan
              <span className="text-[#D94326]"> Bertumbuh Bersama.</span>
            </h2>

            <Link
              href="/psb"
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#D94326] px-7 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:-translate-y-1 hover:bg-white hover:text-[#171713]"
            >
              Informasi PSB
              <ArrowRight size={17} />
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}
