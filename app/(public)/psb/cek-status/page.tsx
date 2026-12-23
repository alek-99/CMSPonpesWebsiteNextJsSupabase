
"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileSearch,
  Info,
  XCircle,
} from "lucide-react";

import { cekStatus } from "@/app/actions/public";
import { Halaman, Isian, tombol } from "@/components/public/ui";

const label: Record<string, string> = {
  menunggu: "Menunggu Pemeriksaan",
  diverifikasi: "Sedang Diperiksa",
  diterima: "Diterima",
  ditolak: "Ditolak",
  daftar_ulang: "Daftar Ulang",
};

const statusStyle: Record<
  string,
  { icon: typeof Clock3; deskripsi: string; warna: string }
> = {
  menunggu: {
    icon: Clock3,
    deskripsi: "Pendaftaran Anda telah kami terima dan sedang menunggu pemeriksaan.",
    warna: "text-amber-700",
  },
  diverifikasi: {
    icon: FileSearch,
    deskripsi: "Berkas pendaftaran Anda sedang diperiksa oleh panitia.",
    warna: "text-blue-700",
  },
  diterima: {
    icon: CheckCircle2,
    deskripsi: "Selamat! Anda dinyatakan diterima sebagai calon santri.",
    warna: "text-green-700",
  },
  ditolak: {
    icon: XCircle,
    deskripsi: "Mohon perhatikan keterangan dari panitia terkait hasil pendaftaran.",
    warna: "text-red-700",
  },
  daftar_ulang: {
    icon: ClipboardCheck,
    deskripsi: "Pendaftaran Anda diterima. Silakan melanjutkan proses daftar ulang.",
    warna: "text-green-700",
  },
};

export default function CekStatus() {
  const [hasil, cek, proses] = useActionState(cekStatus, {});

  const status = hasil.status ?? "";
  const konfigurasi = statusStyle[status];
  const IconStatus = konfigurasi?.icon;

  return (
    // <Halaman judul="Cek Status Pendaftaran">
      <main className="w-full overflow-hidden bg-[#F5F2EA] text-[#171713]">
        {/* HERO */}
        <section className="relative w-full px-5 pb-14 pt-8 md:px-12 md:pb-20 lg:px-16 lg:pt-12 xl:px-20">
          <div className="flex items-center justify-between border-b border-[#171713]/20 pb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D94326] md:text-xs">
              Penerimaan Santri Baru
            </p>

            <p className="text-[10px] uppercase tracking-[0.2em] text-[#171713]/50 md:text-xs">
              Informasi Pendaftaran
            </p>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-12 md:items-end md:py-20">
            <div className="md:col-span-8">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#D94326]">
                Pantau Proses Seleksi
              </p>

              <h1 className="max-w-5xl text-[clamp(3.5rem,9vw,8.5rem)] font-black uppercase leading-[0.82] tracking-[-0.075em]">
                CEK
                <br />
                STATUS
                <span className="text-[#D94326]">.</span>
              </h1>
            </div>

            <div className="md:col-span-4 md:pb-2">
              <div className="mb-5 h-1 w-16 bg-[#D94326]" />
              <p className="max-w-sm text-base leading-relaxed text-[#171713]/65 md:text-lg">
                Ketahui perkembangan pendaftaran calon santri Pondok Pesantren
                Salafi Mansyaul Huda melalui halaman pemeriksaan status ini.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#171713]/20 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs uppercase tracking-[0.15em] text-[#171713]/50">
              PSB — Pondok Pesantren Salafi Mansyaul Huda
            </p>

            <Link
              href="/psb"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] transition-colors hover:text-[#D94326]"
            >
              <ArrowLeft size={15} />
              Kembali ke Informasi PSB
            </Link>
          </div>
        </section>

        {/* FORM CEK STATUS */}
        <section className="w-full bg-[#EBE6DB] px-5 py-16 md:px-12 md:py-24 lg:px-16 xl:px-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#D94326]">
                01 / Pemeriksaan
              </p>

              <h2 className="max-w-lg text-4xl font-black uppercase leading-[0.95] tracking-[-0.06em] md:text-6xl">
                Temukan Informasi Pendaftaran Anda.
              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-[#171713]/65 md:text-base">
                Masukkan nomor pendaftaran dan nomor HP wali yang digunakan
                saat mengisi formulir pendaftaran. Pastikan data yang
                dimasukkan sudah benar.
              </p>

              <div className="mt-10 flex gap-4 border-t border-[#171713]/20 pt-6">
                <Info className="mt-1 shrink-0 text-[#D94326]" size={20} />
                <p className="text-sm leading-6 text-[#171713]/60">
                  Data pendaftaran hanya dapat diperiksa menggunakan nomor
                  pendaftaran dan nomor HP wali yang sesuai.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="border border-[#171713]/15 bg-[#F5F2EA] p-6 md:p-10">
                <div className="mb-8 flex items-center justify-between border-b border-[#171713]/15 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94326]">
                      Formulir
                    </p>
                    <h3 className="mt-2 text-2xl font-black uppercase tracking-tight">
                      Cek Pendaftaran
                    </h3>
                  </div>

                  <FileSearch
                    size={34}
                    strokeWidth={1.4}
                    className="text-[#D94326]"
                  />
                </div>

                <form
                  className="space-y-6"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = new FormData(e.currentTarget);
                    startTransition(() => cek(data));
                  }}
                >
                  <Isian
                    label="Nomor Pendaftaran"
                    name="nomor"
                  />

                  <Isian
                    label="Nomor HP Wali"
                    name="no_hp"
                    type="tel"
                  />

                  <button
                    disabled={proses}
                    className={`${tombol} flex w-full items-center justify-center gap-3 disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {proses ? "Sedang Memeriksa..." : "Periksa Status Pendaftaran"}
                    {!proses && <ArrowRight size={17} />}
                  </button>

                  <p className="text-center text-xs leading-5 text-[#171713]/45">
                    Pastikan nomor pendaftaran dan nomor HP wali sesuai
                    dengan data yang didaftarkan.
                  </p>
                </form>
              </div>

              {/* ERROR */}
              {hasil.error && (
                <div
                  role="alert"
                  className="mt-5 flex gap-3 border border-red-700/20 bg-red-50 p-5 text-red-800"
                >
                  <XCircle className="mt-0.5 shrink-0" size={20} />
                  <div>
                    <p className="font-bold">Pemeriksaan Gagal</p>
                    <p className="mt-1 text-sm leading-6">{hasil.error}</p>
                  </div>
                </div>
              )}

              {/* HASIL */}
              {hasil.status && (
                <div className="mt-8 border-2 border-[#D9B45A] bg-[#F5F2EA]">
                  <div className="flex items-center justify-between bg-[#171713] px-6 py-5 text-[#F5F2EA] md:px-8">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B45A]">
                        Hasil Pemeriksaan
                      </p>
                      <h3 className="mt-1 text-xl font-black uppercase tracking-tight">
                        Status Pendaftaran
                      </h3>
                    </div>
                    <ClipboardCheck
                      size={30}
                      strokeWidth={1.4}
                      className="text-[#D9B45A]"
                    />
                  </div>

                  <div className="p-6 md:p-8">
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#171713]/45">
                      Nama Calon Santri
                    </p>

                    <p className="mt-2 text-2xl font-black uppercase tracking-tight md:text-3xl">
                      {hasil.nama}
                    </p>

                    <div className="my-6 border-t border-[#171713]/15" />

                    <div className="flex items-start gap-4">
                      {IconStatus && (
                        <IconStatus
                          size={30}
                          strokeWidth={1.7}
                          className={`mt-1 shrink-0 ${konfigurasi.warna}`}
                        />
                      )}

                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#171713]/45">
                          Status Saat Ini
                        </p>

                        <p
                          className={`mt-2 text-2xl font-black uppercase tracking-tight md:text-3xl ${konfigurasi?.warna ?? "text-[#171713]"}`}
                        >
                          {label[status] ?? status}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-[#171713]/65">
                          {konfigurasi?.deskripsi}
                        </p>
                      </div>
                    </div>

                    {hasil.alasan && (
                      <div className="mt-7 border-l-4 border-[#D94326] bg-[#EBE6DB] p-5">
                        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#D94326]">
                          Keterangan Panitia
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#171713]/75">
                          {hasil.alasan}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="w-full bg-[#171713] px-5 py-16 text-[#F5F2EA] md:px-12 md:py-20 lg:px-16 xl:px-20">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#D94326]">
                Informasi Lebih Lanjut
              </p>

              <h2 className="max-w-3xl text-4xl font-black uppercase leading-[0.95] tracking-[-0.06em] md:text-6xl">
                Ada Pertanyaan Tentang Pendaftaran?
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-white/55">
                Hubungi pihak pesantren untuk mendapatkan informasi lebih
                lanjut mengenai proses penerimaan santri baru.
              </p>
            </div>

            <div className="md:col-span-4 md:flex md:justify-end">
              <Link
                href="/kontak"
                className="inline-flex items-center gap-4 border border-white/30 px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] transition-colors hover:border-[#D94326] hover:bg-[#D94326]"
              >
                Hubungi Kami
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    // </Halaman>
  );
}
