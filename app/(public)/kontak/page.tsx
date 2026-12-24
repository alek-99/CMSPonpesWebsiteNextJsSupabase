
import type { Metadata } from "next";
import Link from "next/link";

import { buildPageMetadata } from "@/lib/seo";
import { getPengaturan } from "@/lib/public/data";
import FormKontak from "./form";
import ScrambleText from "@/components/public/ScrambleText";

import {
  MapPin,
  Mail,
  ArrowUpRight,
  ArrowRight,
  MessageCircle,
} from "lucide-react";

const nomorWhatsapp = (nomor: string) => nomor.replace(/\D/g, "");

export const metadata: Metadata = buildPageMetadata({
  title: "Kontak & Lokasi Pondok",
  description:
    "Hubungi Pondok Pesantren Salafi Mansyaul Huda melalui WhatsApp, email, peta lokasi, atau formulir pesan resmi.",
  path: "/kontak",
});

export default async function Kontak() {
  const d = await getPengaturan();

  const mapsValid = Boolean(
    d.maps_embed_url?.startsWith("https://www.google.com/maps/embed"),
  );

  return (
    <main className="overflow-hidden bg-[#F5F2EA] text-[#171713]">
      <section className="relative border-b-[8px] border-[#171713]">
        <div className="absolute right-0 top-0 h-full w-2.5 bg-[#D94326] sm:w-3 md:w-5" />

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-6 md:px-10 md:pb-20 md:pt-6">
          <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#D94326] sm:text-[10px] sm:tracking-[0.2em]">
              Contact & Information
            </p>
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-black/40 sm:text-[9px] sm:tracking-[0.15em]">
              Mansyaul Huda
            </p>
          </div>

          <div className="py-12 sm:py-14 md:py-20">
            <p className="text-center text-[9px] font-bold uppercase tracking-[0.2em] text-[#D94326] sm:text-[10px] sm:tracking-[0.3em]">
              Kami Siap Membantu Anda
            </p>

            <h1 className="mt-5 text-center text-[clamp(3.5rem,14vw,8.5rem)] font-black uppercase leading-[0.86] tracking-[-0.085em]">
              <ScrambleText text="LET'S" />
              <br />
              <span className="text-[#D94326]">
                <ScrambleText text="TALK." />
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-center text-sm leading-7 text-black/55 sm:mt-8 sm:text-base sm:leading-8">
              Punya pertanyaan mengenai Pondok Pesantren Mansyaul Huda?
              Silakan hubungi kami atau kirimkan pesan melalui formulir
              berikut.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-black/40 sm:text-[9px] sm:tracking-[0.2em]">
              Kami senang dapat terhubung dengan Anda
            </p>
            <Link
              href="#form-kontak"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] transition hover:gap-4"
            >
              Kirim Pesan <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-black/10 py-14 sm:py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <SectionLabel nomor="01" label="Contact Information" />

              <h2 className="mt-7 text-3xl font-black uppercase leading-tight tracking-tight sm:mt-8 sm:text-4xl">
                <ScrambleText text="Temukan" />
                <br />
                <span className="text-[#D94326]">
                  <ScrambleText text="Kami Di Sini." />
                </span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-black/55 sm:leading-8">
                Silakan hubungi pengelola pondok untuk mendapatkan informasi
                lebih lanjut mengenai pendidikan, kegiatan, maupun
                penerimaan santri baru.
              </p>

              <div className="mt-8">
                {d.alamat && (
                  <div className="flex gap-4 border-t border-black/10 py-5 sm:gap-5 sm:py-6">
                    <IconBox><MapPin size={20} /></IconBox>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        Alamat Pondok
                      </p>
                      <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-black/65">
                        {d.alamat}
                      </p>
                      {mapsValid && (
                        <a
                          href={d.maps_embed_url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#D94326] hover:underline"
                        >
                          Lihat lokasi <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {d.nomor_whatsapp && (
                  <div className="flex gap-4 border-t border-black/10 py-5 sm:gap-5 sm:py-6">
                    <IconBox><MessageCircle size={20} /></IconBox>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D94326]">
                        WhatsApp
                      </p>
                      <p className="mt-2 break-words text-sm text-black/65">
                        {d.nomor_whatsapp}
                      </p>
                      <a
                        href={`https://wa.me/${nomorWhatsapp(d.nomor_whatsapp)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#D94326] hover:underline"
                      >
                        Hubungi WhatsApp <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                )}

                {d.email_kontak && (
                  <div className="flex gap-4 border-y border-black/10 py-5 sm:gap-5 sm:py-6">
                    <IconBox><Mail size={20} /></IconBox>
                    <div className="min-w-0">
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
                        Kirim Email <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {d.nomor_whatsapp && (
                <a
                  href={`https://wa.me/${nomorWhatsapp(d.nomor_whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 flex items-center justify-between gap-4 bg-[#171713] px-4 py-5 text-white transition hover:bg-[#D94326] sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <MessageCircle size={23} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">Butuh Informasi Cepat?</p>
                      <p className="mt-1 text-[10px] text-white/55">
                        Hubungi kami melalui WhatsApp
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight size={19} className="shrink-0" />
                </a>
              )}
            </div>

            <div
              id="form-kontak"
              className="scroll-mt-24 min-w-0 bg-[#EBE6DB] p-5 sm:p-7 md:p-10"
            >
              <SectionLabel nomor="02" label="Send Us A Message" />

              <h2 className="mt-6 text-3xl font-black uppercase tracking-tight sm:mt-7 sm:text-4xl">
                <ScrambleText text="Kirim" />
                <br />
                <span className="text-[#D94326]">
                  <ScrambleText text="Pesan Anda." />
                </span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-black/50">
                Isi formulir berikut dengan informasi yang benar. Tim kami
                akan menerima pesan Anda.
              </p>

              <div className="mt-7 sm:mt-9">
                <FormKontak />
              </div>
            </div>
          </div>
        </div>
      </section>

      {mapsValid && (
        <section className="py-14 sm:py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
            <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D94326]">
                  Find Our Location
                </p>
                <h2 className="mt-3 text-2xl font-black uppercase tracking-tight sm:text-3xl md:text-4xl">
                  <ScrambleText text="Lokasi Pondok." />
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-black/50">
                Kunjungi lokasi Pondok Pesantren Mansyaul Huda melalui peta
                berikut.
              </p>
            </div>

            <div className="overflow-hidden border border-black/10 bg-[#E9E2D5] p-1.5 sm:p-2">
              <iframe
                src={d.maps_embed_url!}
                title="Lokasi Pondok Pesantren Mansyaul Huda"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[300px] w-full border-0 sm:h-[400px] md:h-[480px]"
              />
            </div>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-[#171713]">
        <div className="absolute right-0 top-0 h-full w-2.5 bg-[#D94326] sm:w-3" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:px-10 md:py-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E56A4F]">
            Mansyaul Huda
          </p>

          <div className="mt-6 flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <h2 className="max-w-2xl text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-3xl md:text-5xl">
              <ScrambleText text="Mari Terhubung dan" />
              <span className="text-[#D94326]">
                {" "}<ScrambleText text="Bertumbuh Bersama." />
              </span>
            </h2>

            <Link
              href="/psb"
              className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[#D94326] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:-translate-y-1 hover:bg-white hover:text-[#171713] sm:px-7"
            >
              Informasi PSB <ArrowRight size={17} />
            </Link>
          </div>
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

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E9E2D5] text-[#D94326]">
      {children}
    </div>
  );
}
