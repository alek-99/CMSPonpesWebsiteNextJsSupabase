"use client";

import {
  startTransition,
  useActionState,
  useRef,
  useState,
} from "react";

import { daftarPsb } from "@/app/actions/public";
import { Isian, tombol } from "@/components/public/ui";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  UploadCloud,
  UserRound,
  UsersRound,
  ClipboardCheck,
  Sparkles,
  X,
  Copy,
} from "lucide-react";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const MERAH = "#B5121B";
const MERAH_GELAP = "#850D15";

const langkah = [
  {
    judul: "Data Santri",
    deskripsi: "Informasi calon santri",
    icon: UserRound,
  },
  {
    judul: "Data Wali",
    deskripsi: "Informasi orang tua/wali",
    icon: UsersRound,
  },
  {
    judul: "Dokumen",
    deskripsi: "Kelengkapan berkas",
    icon: FileText,
  },
  {
    judul: "Konfirmasi",
    deskripsi: "Periksa pendaftaran",
    icon: ClipboardCheck,
  },
];

const dokumen = [
  {
    name: "akta_kelahiran",
    label: "Akta Kelahiran",
    description: "Unggah akta kelahiran calon santri.",
  },
  {
    name: "kartu_keluarga",
    label: "Kartu Keluarga",
    description: "Unggah kartu keluarga yang masih berlaku.",
  },
];

type UploadDokumenProps = {
  name: string;
  label: string;
  description: string;
  file: File | null;
  onChange: (name: string, file: File | null) => void;
};

function UploadDokumen({
  name,
  label,
  description,
  file,
  onChange,
}: UploadDokumenProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function hapusFile() {
    onChange(name, null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label
          htmlFor={name}
          className="text-sm font-bold text-[#242424]"
        >
          {label}
          <span className="ml-1 text-[#B5121B]">*</span>
        </label>

        <p className="mt-1 text-xs text-gray-400">
          {description}
        </p>
      </div>

      <div
        className={`relative rounded-xl border transition ${
          file
            ? "border-red-200 bg-red-50/50"
            : "border-dashed border-gray-300 bg-gray-50 hover:border-[#B5121B] hover:bg-red-50/30"
        }`}
      >
        <input
          ref={inputRef}
          id={name}
          type="file"
          name={name}
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          required
          className="sr-only"
          onChange={(event) => {
            onChange(name, event.target.files?.[0] ?? null);
          }}
        />

        {file ? (
          <div className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-[#B5121B]">
              <FileCheck2 size={23} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-bold text-gray-800">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
                {" · "}Siap diunggah
              </p>
            </div>

            <button
              type="button"
              onClick={hapusFile}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-100 hover:text-red-600"
              aria-label="Hapus file"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <label
            htmlFor={name}
            className="flex cursor-pointer items-center gap-4 p-5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#B5121B]">
              <UploadCloud size={23} />
            </div>

            <div>
              <p className="text-sm font-bold text-gray-800">
                Pilih dokumen
              </p>

              <p className="mt-1 text-xs text-gray-400">
                PDF, JPG, PNG · Maksimal 2 MB
              </p>
            </div>

            <div className="ml-auto text-xs font-bold text-[#B5121B]">
              Browse
            </div>
          </label>
        )}
      </div>
    </div>
  );
}

export default function FormPsb() {
  const [hasil, kirim, proses] = useActionState(daftarPsb, {});

  const [step, setStep] = useState(0);

  const [files, setFiles] = useState<Record<string, File | null>>({
    akta_kelahiran: null,
    kartu_keluarga: null,
  });

  const [setuju, setSetuju] = useState(false);

  const ref = useRef<HTMLFormElement>(null);

  const progress = ((step + 1) / langkah.length) * 100;

  function validasiFile(): string | null {
    for (const doc of dokumen) {
      const file = files[doc.name];

      if (!file) {
        return `${doc.label} wajib diunggah.`;
      }

      if (file.size === 0) {
        return `${doc.label} tidak boleh kosong.`;
      }

      if (file.size > MAX_FILE_SIZE) {
        return `${doc.label} maksimal berukuran 2 MB.`;
      }

      const extension = file.name.split(".").pop()?.toLowerCase();

      if (!["pdf", "jpg", "jpeg", "png"].includes(extension ?? "")) {
        return `Format ${doc.label} harus PDF, JPG, atau PNG.`;
      }
    }

    return null;
  }

  function validasi(): boolean {
    if (!ref.current) return false;

    const panel = ref.current.querySelector(
      `[data-step="${step}"]`
    );

    if (!panel) return false;

    const fields = panel.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >("input, textarea, select");

    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }

    if (step === 2) {
      const error = validasiFile();

      if (error) {
        alert(error);
        return false;
      }
    }

    if (step === 3 && !setuju) {
      alert("Silakan centang persetujuan terlebih dahulu.");
      return false;
    }

    return true;
  }

  function lanjut() {
    if (!validasi()) return;

    if (step < 3) {
      setStep((current) => current + 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    if (!ref.current) return;

    const error = validasiFile();

    if (error) {
      alert(error);
      setStep(2);
      return;
    }

    if (!setuju) {
      alert("Persetujuan wali wajib dicentang.");
      return;
    }

    const data = new FormData(ref.current);

    for (const doc of dokumen) {
      const file = files[doc.name];

      if (file) {
        data.set(doc.name, file, file.name);
      }
    }

    data.set("persetujuan", "on");

    startTransition(() => {
      kirim(data);
    });
  }

  function kembali() {
    setStep((current) => Math.max(0, current - 1));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function pilihFile(name: string, file: File | null) {
    setFiles((previous) => ({
      ...previous,
      [name]: file,
    }));
  }

  // SUCCESS PAGE
  if (hasil.sukses) {
    return (
      <div className="min-h-screen bg-white px-4 py-16">
        <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-black/5">

          <div className="bg-[#B5121B] px-8 py-14 text-center text-white">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-white/10">
              <CheckCircle2 size={42} />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70">
              Pendaftaran Berhasil
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight">
              Alhamdulillah.
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-white/80">
              Data pendaftaran calon santri berhasil dikirim.
              Silakan simpan nomor pendaftaran untuk memeriksa
              status seleksi.
            </p>
          </div>

          <div className="p-8 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Nomor Pendaftaran
            </p>

            <div className="mt-4 rounded-xl border border-dashed border-[#B5121B]/40 bg-red-50 px-4 py-7">
              <p className="break-all text-3xl font-black tracking-wider text-[#B5121B]">
                {hasil.sukses}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigator.clipboard.writeText(String(hasil.sukses))
              }
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#B5121B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#850D15]"
            >
              <Copy size={16} />
              Salin Nomor Pendaftaran
            </button>

            <p className="mt-5 text-xs leading-6 text-gray-400">
              Simpan nomor ini dengan baik untuk keperluan
              pengecekan status pendaftaran.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">

      {/* MAIN CONTAINER */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-8 lg:py-16">

        {/* LEFT PANEL */}
        <aside className="relative flex h-fit min-h-[620px] flex-col justify-between overflow-hidden rounded-2xl bg-[#B5121B] p-7 text-white sm:p-10 lg:sticky lg:top-8">

          {/* DECORATION */}
          <div className="pointer-events-none absolute -right-24 top-32 h-72 w-72 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-12 top-48 h-52 w-52 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">

            {/* BRAND */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#B5121B]">
                <GraduationCap size={25} />
              </div>

              <div>
                <p className="text-sm font-black tracking-wide">
                  MANSYAUL HUDA
                </p>

                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/65">
                  Pondok Pesantren
                </p>
              </div>
            </div>

            {/* EDITORIAL TYPOGRAPHY */}
            <div className="relative mt-16 pb-5">

              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">
                Penerimaan Santri Baru
              </p>

              <div className="relative mt-7">

                <h1 className="relative z-10 text-[clamp(4rem,8vw,6.5rem)] font-black leading-[0.78] tracking-[-0.075em]">
                  Masa
                  <br />
                  Depan.
                </h1>

                <div className="relative -mt-1 ml-8">
                  <p className="whitespace-nowrap text-[clamp(3.4rem,7vw,5.5rem)] font-black leading-[0.9] tracking-[-0.075em] text-white/30">
                    Dimulai
                  </p>
                </div>

                <h2 className="relative z-10 -mt-1 text-[clamp(3.8rem,8vw,6rem)] font-black leading-[0.82] tracking-[-0.075em]">
                  Di Sini
                  <span className="text-white/40">.</span>
                </h2>
              </div>

              <div className="mt-9 max-w-sm">
                <p className="text-sm leading-7 text-white/75">
                  Awali perjalanan pendidikan, ilmu, dan
                  akhlak mulia bersama keluarga besar
                  Pondok Pesantren Mansyaul Huda.
                </p>
              </div>
            </div>
          </div>

          {/* BOTTOM INFORMATION */}
          <div className="relative z-10 mt-12">

            <div className="mb-6 h-px bg-white/20" />

            <div className="grid grid-cols-2 gap-5">
              <div>
                <ShieldCheck size={19} className="mb-3 text-white/80" />

                <p className="text-xs font-bold">
                  Data Terjaga
                </p>

                <p className="mt-1 text-[10px] leading-5 text-white/55">
                  Informasi diproses dengan aman.
                </p>
              </div>

              <div>
                <HeartHandshake size={19} className="mb-3 text-white/80" />

                <p className="text-xs font-bold">
                  Mudah & Praktis
                </p>

                <p className="mt-1 text-[10px] leading-5 text-white/55">
                  Pendaftaran online dari mana saja.
                </p>
              </div>
            </div>

            <p className="mt-10 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Pendidikan · Akhlak · Masa Depan
            </p>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <section className="min-w-0 rounded-2xl border border-gray-100 bg-white shadow-sm">

          {/* HEADER */}
          <div className="border-b border-gray-100 px-5 py-7 sm:px-9 sm:py-9">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#B5121B]">
                <span className="h-2 w-2 rounded-full bg-[#B5121B]" />
                Pendaftaran Online
              </span>

              <span className="text-xs font-semibold text-gray-400">
                {String(step + 1).padStart(2, "0")} / 04
              </span>
            </div>

            <h2 className="mt-6 text-3xl font-black tracking-[-0.05em] text-[#202020] sm:text-4xl">
              Formulir
              <br />
              <span className="text-[#B5121B]">
                Pendaftaran Santri.
              </span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-gray-400">
              Lengkapi informasi calon santri dan orang tua
              untuk memulai proses penerimaan santri baru.
            </p>

            {/* PROGRESS */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Progres Pendaftaran
                </span>

                <span className="text-xs font-black text-[#B5121B]">
                  {Math.round(progress)}%
                </span>
              </div>

              <div className="h-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full bg-[#B5121B] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* STEPPER */}
            <div className="mt-8 grid grid-cols-4 gap-2">
              {langkah.map((item, index) => {
                const Icon = item.icon;
                const aktif = step === index;
                const selesai = step > index;

                return (
                  <button
                    key={item.judul}
                    type="button"
                    disabled={index > step || proses}
                    onClick={() => {
                      if (index < step) setStep(index);
                    }}
                    className="group flex min-w-0 flex-col items-center gap-2 disabled:cursor-default"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all sm:h-12 sm:w-12 ${
                        selesai
                          ? "bg-[#B5121B] text-white"
                          : aktif
                            ? "bg-[#B5121B] text-white shadow-lg shadow-red-900/15"
                            : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {selesai ? (
                        <Check size={19} />
                      ) : (
                        <Icon size={19} />
                      )}
                    </div>

                    <span
                      className={`text-[9px] font-bold sm:text-[11px] ${
                        aktif || selesai
                          ? "text-[#B5121B]"
                          : "text-gray-400"
                      }`}
                    >
                      {item.judul}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FORM */}
          <form
            ref={ref}
            onSubmit={(event) => event.preventDefault()}
            noValidate
            className="p-5 sm:p-9"
          >

            {/* STEP TITLE */}
            <div className="mb-8">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#B5121B]">
                Tahap 0{step + 1}
              </p>

              <h3 className="mt-2 text-2xl font-black tracking-tight text-[#202020]">
                {langkah[step].judul}
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                {langkah[step].deskripsi}
              </p>
            </div>

            {/* STEP 1 - DATA SANTRI */}
            <div
              data-step="0"
              className={
                step === 0
                  ? "space-y-5 animate-in fade-in duration-300"
                  : "hidden"
              }
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Isian
                  label="Nama lengkap"
                  name="nama_lengkap"
                />

                <Isian
                  label="Tempat lahir"
                  name="tempat_lahir"
                />
              </div>

              <Isian
                label="Tanggal lahir"
                name="tanggal_lahir"
                type="date"
              />

              <Isian
                label="Alamat lengkap"
                name="alamat"
                type="area"
              />

              <Isian
                label="Asal sekolah"
                name="asal_sekolah"
              />
            </div>

            {/* STEP 2 - DATA WALI */}
            <div
              data-step="1"
              className={
                step === 1
                  ? "space-y-5 animate-in fade-in duration-300"
                  : "hidden"
              }
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Isian
                  label="Nama ayah"
                  name="nama_ayah"
                />

                <Isian
                  label="Nama ibu"
                  name="nama_ibu"
                />
              </div>

              <Isian
                label="Alamat orang tua/wali"
                name="alamat_wali"
                type="area"
              />

              <Isian
                label="Nomor HP / WhatsApp wali"
                name="no_hp_wali"
                type="tel"
              />

              <div className="flex gap-3 rounded-xl border border-red-100 bg-red-50/60 p-4">
                <ShieldCheck
                  size={19}
                  className="shrink-0 text-[#B5121B]"
                />

                <p className="text-xs leading-6 text-gray-600">
                  Pastikan nomor WhatsApp aktif agar pihak
                  pesantren dapat menghubungi orang tua/wali
                  terkait proses pendaftaran.
                </p>
              </div>
            </div>

            {/* STEP 3 - DOKUMEN */}
            <div
              data-step="2"
              className={
                step === 2
                  ? "space-y-7 animate-in fade-in duration-300"
                  : "hidden"
              }
            >
              {dokumen.map((doc) => (
                <UploadDokumen
                  key={doc.name}
                  {...doc}
                  file={files[doc.name] ?? null}
                  onChange={pilihFile}
                />
              ))}

              <div className="rounded-xl bg-gray-50 p-5">
                <div className="flex items-center gap-2">
                  <FileText size={17} className="text-[#B5121B]" />

                  <p className="text-xs font-bold text-gray-800">
                    Ketentuan Dokumen
                  </p>
                </div>

                <ul className="mt-3 space-y-2 text-xs leading-5 text-gray-500">
                  <li>• Format PDF, JPG, atau PNG.</li>
                  <li>• Ukuran maksimal setiap dokumen 2 MB.</li>
                  <li>• Pastikan dokumen terlihat jelas dan terbaca.</li>
                </ul>
              </div>
            </div>

            {/* STEP 4 - KONFIRMASI */}
            <div
              data-step="3"
              className={
                step === 3
                  ? "space-y-6 animate-in fade-in duration-300"
                  : "hidden"
              }
            >
              <div className="rounded-xl border border-gray-100 p-5">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#B5121B]">
                    <ClipboardCheck size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-black text-gray-800">
                      Pemeriksaan Akhir
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Periksa kelengkapan pendaftaran.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {[
                    ["Data calon santri", true],
                    ["Data orang tua/wali", true],
                    ["Akta kelahiran", !!files.akta_kelahiran],
                    ["Kartu keluarga", !!files.kartu_keluarga],
                  ].map(([label, valid]) => (
                    <div
                      key={String(label)}
                      className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                    >
                      <span className="text-xs font-medium text-gray-600">
                        {label}
                      </span>

                      {valid ? (
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600">
                          <CheckCircle2 size={15} />
                          Lengkap
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-red-500">
                          Belum lengkap
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-5 transition hover:border-[#B5121B]">
                <input
                  type="checkbox"
                  name="persetujuan"
                  required
                  checked={setuju}
                  onChange={(event) =>
                    setSetuju(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-[#B5121B]"
                />

                <span className="text-xs leading-6 text-gray-600">
                  Saya orang tua/wali menyatakan bahwa seluruh
                  data dan dokumen yang diberikan adalah benar.
                  Saya menyetujui pemrosesan data pribadi calon
                  santri untuk keperluan pendaftaran dan
                  administrasi pesantren.
                </span>
              </label>
            </div>

            {/* HONEYPOT */}
            <input
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            {/* ERROR */}
            {hasil.error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#B5121B]"
              >
                {hasil.error}
              </div>
            )}

            {/* NAVIGATION */}
            <div className="mt-10 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">

              {step > 0 ? (
                <button
                  type="button"
                  onClick={kembali}
                  disabled={proses}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-5 py-3 text-xs font-bold text-gray-600 transition hover:border-gray-400 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  Kembali
                </button>
              ) : (
                <span className="text-[10px] text-gray-400">
                  * Wajib diisi
                </span>
              )}

              <button
                type="button"
                onClick={lanjut}
                disabled={proses}
                className={`${tombol} inline-flex items-center justify-center gap-3 rounded-lg bg-[#B5121B] px-7 py-3.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#850D15] disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {proses ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Mengirim pendaftaran...
                  </>
                ) : step === 3 ? (
                  <>
                    Kirim Pendaftaran
                    <Check size={17} />
                  </>
                ) : (
                  <>
                    Lanjutkan
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 bg-white px-5 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            © {new Date().getFullYear()} Pondok Pesantren Mansyaul Huda
          </p>

          <p className="text-[10px] text-gray-400">
            Penerimaan Santri Baru · Pendaftaran Online
          </p>
        </div>
      </footer>
    </div>
  );
}