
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
} from "lucide-react";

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

export default function FormPsb() {
  const [hasil, kirim, proses] = useActionState(daftarPsb, {});
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [setuju, setSetuju] = useState(false);

  const ref = useRef<HTMLFormElement>(null);

  const progress = ((step + 1) / langkah.length) * 100;

  function validasi() {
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
      for (const doc of dokumen) {
        const file = files[doc.name];

        if (!file) {
          alert(`Silakan unggah ${doc.label}.`);
          return false;
        }

        if (file.size > 2 * 1024 * 1024) {
          alert(`${doc.label} maksimal 2 MB.`);
          return false;
        }

        if (
          !["application/pdf", "image/jpeg", "image/png"].includes(
            file.type
          )
        ) {
          alert(`Format ${doc.label} harus PDF, JPG, atau PNG.`);
          return false;
        }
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
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (!ref.current) return;

      const data = new FormData(ref.current);

      startTransition(() => kirim(data));
    }
  }

  function kembali() {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pilihFile(name: string, file: File | null) {
    setFiles((prev) => ({ ...prev, [name]: file }));
  }

  if (hasil.sukses) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-xl">
          <div className="bg-emerald-50 px-8 py-12 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2
                size={42}
                className="text-emerald-600"
              />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Pendaftaran Berhasil
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#19372d]">
              Alhamdulillah!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-600">
              Data pendaftaran calon santri berhasil dikirim.
              Simpan nomor pendaftaran berikut untuk memeriksa
              status seleksi.
            </p>
          </div>

          <div className="p-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
              Nomor Pendaftaran
            </p>

            <div className="mt-3 rounded-2xl border-2 border-dashed border-[#D9B45A] bg-amber-50 px-4 py-6">
              <p className="break-all text-3xl font-bold tracking-wider text-[#19372d]">
                {hasil.sukses}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigator.clipboard.writeText(String(hasil.sukses))
              }
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#19372d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#28513f]"
            >
              Salin Nomor Pendaftaran
            </button>

            <p className="mt-5 text-xs leading-6 text-gray-400">
              Simpan nomor ini dengan baik. Gunakan untuk
              pengecekan status pendaftaran.
            </p>
          </div>
        </div>
      </div>
    );
  }

  function UploadDokumen({
    name,
    label,
    description,
  }: {
    name: string;
    label: string;
    description: string;
  }) {
    const file = files[name];

    return (
      <div className="space-y-3">
        <div>
          <label className="text-sm font-bold text-[#19372d]">
            {label} <span className="text-red-500">*</span>
          </label>
          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <label
          htmlFor={name}
          className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition ${
            file
              ? "border-emerald-300 bg-emerald-50"
              : "border-gray-200 bg-gray-50 hover:border-[#D9B45A] hover:bg-amber-50/50"
          }`}
        >
          <input
            id={name}
            type="file"
            name={name}
            accept=".pdf,.jpg,.jpeg,.png"
            required
            className="sr-only"
            onChange={(e) =>
              pilihFile(name, e.target.files?.[0] ?? null)
            }
          />

          {file ? (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <FileCheck2 size={25} />
              </div>

              <p className="max-w-full break-all text-sm font-bold text-emerald-800">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-emerald-600">
                {(file.size / 1024 / 1024).toFixed(2)} MB
                · Dokumen siap diunggah
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  pilihFile(name, null);
                  const input = document.getElementById(
                    name
                  ) as HTMLInputElement | null;
                  if (input) input.value = "";
                }}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
              >
                <X size={14} />
                Hapus file
              </button>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#19372d]/10 text-[#19372d]">
                <UploadCloud size={25} />
              </div>

              <p className="text-sm font-bold text-[#19372d]">
                Klik untuk memilih dokumen
              </p>

              <p className="mt-1 text-xs text-gray-400">
                PDF, JPG, atau PNG · Maksimal 2 MB
              </p>
            </>
          )}
        </label>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-16">

      {/* PANEL INFORMASI */}
      <aside className="relative h-fit overflow-hidden rounded-3xl bg-[#19372d] p-7 text-white sm:p-9 lg:sticky lg:top-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D9B45A] text-[#19372d]">
            <GraduationCap size={30} />
          </div>

          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9B45A]">
            Penerimaan Santri Baru
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Mulai Perjalanan Ilmu dan Kebaikan.
          </h1>

          <p className="mt-5 text-sm leading-7 text-white/65">
            Bergabunglah bersama keluarga besar Pondok
            Pesantren Salafi Mansyaul Huda. Lengkapi formulir
            pendaftaran dengan data yang benar.
          </p>

          <div className="my-9 h-px bg-white/15" />

          <div className="space-y-6">
            {[
              {
                icon: ShieldCheck,
                title: "Data Terjaga",
                desc: "Informasi pendaftaran diproses dengan aman.",
              },
              {
                icon: HeartHandshake,
                title: "Proses Mudah",
                desc: "Pendaftaran dapat dilakukan secara online.",
              },
              {
                icon: FileCheck2,
                title: "Dokumen Lengkap",
                desc: "Siapkan dokumen sebelum mengirim formulir.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#D9B45A]">
                  <item.icon size={20} />
                </div>

                <div>
                  <p className="text-sm font-bold">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-white/55">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-[#D9B45A]">
              <Sparkles size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Informasi
              </span>
            </div>

            <p className="mt-3 text-xs leading-6 text-white/65">
              Pastikan seluruh data telah sesuai dengan
              dokumen resmi. Gunakan nomor WhatsApp wali
              yang masih aktif.
            </p>
          </div>
        </div>
      </aside>

      {/* FORM PENDAFTARAN */}
      <section className="min-w-0 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_10px_50px_rgba(0,0,0,0.05)]">

        {/* HEADER */}
        <div className="border-b border-gray-100 px-5 py-7 sm:px-9 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Formulir Online
            </span>

            <span className="text-xs font-medium text-gray-400">
              {step + 1} / 4 Tahapan
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#19372d] sm:text-3xl">
            Formulir Pendaftaran
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Isi informasi berikut untuk mendaftarkan calon santri.
          </p>

          {/* PROGRESS */}
          <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#C9A653] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* STEPPER */}
          <div className="mt-7 grid grid-cols-4 gap-2">
            {langkah.map((item, index) => {
              const Icon = item.icon;
              const aktif = step === index;
              const selesai = step > index;

              return (
                <button
                  key={item.judul}
                  type="button"
                  disabled={index > step}
                  onClick={() => {
                    if (index < step) setStep(index);
                  }}
                  className="group flex min-w-0 flex-col items-center gap-2 text-center disabled:cursor-default"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all sm:h-12 sm:w-12 ${
                      selesai
                        ? "bg-emerald-600 text-white"
                        : aktif
                        ? "bg-[#19372d] text-white shadow-lg shadow-[#19372d]/20"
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
                    className={`text-[10px] font-bold sm:text-xs ${
                      aktif || selesai
                        ? "text-[#19372d]"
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

        {/* FORM BODY */}
        <form
          ref={ref}
          onSubmit={(e) => e.preventDefault()}
          noValidate
          className="p-5 sm:p-9"
        >
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#C9A653]">
              Tahap {step + 1}
            </p>

            <h3 className="mt-2 text-xl font-bold text-[#19372d]">
              {langkah[step].judul}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {langkah[step].deskripsi}
            </p>
          </div>

          {/* STEP 1 */}
          <div
            data-step="0"
            className={step === 0 ? "space-y-5 animate-in fade-in duration-300" : "hidden"}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Isian label="Nama lengkap" name="nama_lengkap" />
              <Isian label="Tempat lahir" name="tempat_lahir" />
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

          {/* STEP 2 */}
          <div
            data-step="1"
            className={step === 1 ? "space-y-5 animate-in fade-in duration-300" : "hidden"}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Isian label="Nama ayah" name="nama_ayah" />
              <Isian label="Nama ibu" name="nama_ibu" />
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

            <div className="rounded-2xl bg-amber-50 p-4 text-xs leading-6 text-amber-900">
              <div className="flex gap-2">
                <ShieldCheck size={17} className="shrink-0" />
                <p>
                  Pastikan nomor WhatsApp aktif agar pihak
                  pesantren dapat menghubungi orang tua/wali.
                </p>
              </div>
            </div>
          </div>

          {/* STEP 3 */}
          <div
            data-step="2"
            className={step === 2 ? "space-y-7 animate-in fade-in duration-300" : "hidden"}
          >
            {dokumen.map((doc) => (
              <UploadDokumen
                key={doc.name}
                {...doc}
              />
            ))}

            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-bold text-[#19372d]">
                Ketentuan dokumen
              </p>
              <ul className="mt-2 space-y-1 text-xs leading-5 text-gray-500">
                <li>• Format file PDF, JPG, atau PNG.</li>
                <li>• Ukuran maksimal setiap dokumen 2 MB.</li>
                <li>• Pastikan dokumen terlihat jelas dan terbaca.</li>
              </ul>
            </div>
          </div>

          {/* STEP 4 */}
          <div
            data-step="3"
            className={step === 3 ? "space-y-6 animate-in fade-in duration-300" : "hidden"}
          >
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#19372d]/10 text-[#19372d]">
                  <ClipboardCheck size={21} />
                </div>
                <div>
                  <p className="font-bold text-[#19372d]">
                    Pemeriksaan Akhir
                  </p>
                  <p className="text-xs text-gray-500">
                    Pastikan semua persyaratan sudah lengkap.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  ["Data calon santri", true],
                  ["Data orang tua/wali", true],
                  ["Akta kelahiran", !!files.akta_kelahiran],
                  ["Kartu keluarga", !!files.kartu_keluarga],
                ].map(([label, valid]) => (
                  <div
                    key={String(label)}
                    className="flex items-center justify-between border-b border-gray-200 pb-3 last:border-0 last:pb-0"
                  >
                    <span className="text-sm text-gray-600">
                      {label}
                    </span>

                    {valid ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                        <CheckCircle2 size={15} />
                        Lengkap
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-red-500">
                        Belum lengkap
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 p-5 transition hover:border-[#C9A653]">
              <input
                type="checkbox"
                name="persetujuan"
                required
                checked={setuju}
                onChange={(e) => setSetuju(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#19372d]"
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
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          {/* ERROR */}
          {hasil.error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {hasil.error}
            </div>
          )}

          {/* NAVIGATION */}
          <div className="mt-9 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button
                type="button"
                onClick={kembali}
                disabled={proses}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                <ArrowLeft size={17} />
                Kembali
              </button>
            ) : (
              <span className="hidden text-xs text-gray-400 sm:block">
                * Wajib diisi
              </span>
            )}

            <button
              type="button"
              onClick={lanjut}
              disabled={proses}
              className={`${tombol} inline-flex items-center justify-center gap-3 rounded-xl px-7 py-3.5 text-sm font-bold transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {proses ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Mengirim pendaftaran...
                </>
              ) : step === 3 ? (
                <>
                  Kirim Pendaftaran
                  <Check size={18} />
                </>
              ) : (
                <>
                  Lanjutkan
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
