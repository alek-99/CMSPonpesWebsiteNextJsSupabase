
"use client";

import { useActionState } from "react";

import { kirimPesan } from "@/app/actions/public";

import {
  Send,
  User,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

export default function FormKontak() {
  const [hasil, kirim, proses] = useActionState(kirimPesan, {});

  if (hasil.sukses) {
    return (
      <div
        role="status"
        className="border border-green-200 bg-white p-7 md:p-9"
      >
        <div className="flex h-14 w-14 items-center justify-center bg-green-50 text-green-700">
          <CheckCircle2 size={30} />
        </div>

        <h3 className="mt-6 text-xl font-black uppercase">
          Pesan Berhasil Dikirim.
        </h3>

        <p className="mt-3 text-sm leading-7 text-black/55">
          {hasil.sukses}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94326] hover:underline"
        >
          Kirim Pesan Lagi
          <ArrowUpRight size={15} />
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-3 w-full border border-black/10 bg-[#F5F2EA] px-4 py-3.5 text-sm text-[#171713] outline-none transition placeholder:text-black/30 focus:border-[#D94326] focus:ring-1 focus:ring-[#D94326]/20 disabled:opacity-50";

  const labelClass =
    "flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-black/60";

  return (
    <form action={kirim} className="space-y-6">

      {/* Nama */}
      <div>
        <label htmlFor="nama" className={labelClass}>
          <User size={14} className="text-[#D94326]" />
          Nama Lengkap
          <span className="text-[#D94326]">*</span>
        </label>

        <input
          id="nama"
          name="nama"
          type="text"
          required
          maxLength={120}
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          disabled={proses}
          className={inputClass}
        />
      </div>

      {/* Email and phone */}
      <div className="grid gap-6 sm:grid-cols-2">

        <div>
          <label htmlFor="email" className={labelClass}>
            <Mail size={14} className="text-[#D94326]" />
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            maxLength={150}
            placeholder="nama@email.com"
            autoComplete="email"
            disabled={proses}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="no_hp" className={labelClass}>
            <Phone size={14} className="text-[#D94326]" />
            Nomor HP
          </label>

          <input
            id="no_hp"
            name="no_hp"
            type="tel"
            maxLength={20}
            placeholder="08xxxxxxxxxx"
            autoComplete="tel"
            disabled={proses}
            className={inputClass}
          />
        </div>

      </div>

      {/* Subject */}
      <div>
        <label htmlFor="subjek" className={labelClass}>
          <MessageSquare size={14} className="text-[#D94326]" />
          Subjek Pesan
          <span className="text-[#D94326]">*</span>
        </label>

        <input
          id="subjek"
          name="subjek"
          type="text"
          required
          maxLength={150}
          placeholder="Tuliskan subjek pesan"
          disabled={proses}
          className={inputClass}
        />
      </div>

      {/* Message */}
      <div>
        <label htmlFor="pesan" className={labelClass}>
          <Send size={14} className="text-[#D94326]" />
          Isi Pesan
          <span className="text-[#D94326]">*</span>
        </label>

        <textarea
          id="pesan"
          name="pesan"
          required
          rows={6}
          maxLength={5000}
          placeholder="Tuliskan pertanyaan atau pesan Anda di sini..."
          disabled={proses}
          className={`${inputClass} resize-y leading-7`}
        />
      </div>

      {/* Honeypot anti spam */}
      <div
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Error */}
      {hasil.error && (
        <div
          role="alert"
          className="border-l-2 border-[#D94326] bg-white p-4 text-sm leading-6 text-[#B8321B]"
        >
          {hasil.error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={proses}
        className="group flex w-full items-center justify-between bg-[#D94326] px-6 py-4 text-white transition hover:bg-[#B8321B] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.15em]">
          <Send size={17} />
          {proses ? "Mengirim Pesan..." : "Kirim Pesan"}
        </span>

        <ArrowUpRight
          size={19}
          className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
        />
      </button>

      <p className="text-center text-[10px] leading-6 text-black/40">
        Informasi yang Anda kirimkan akan digunakan untuk keperluan
        komunikasi dengan pihak pondok pesantren.
      </p>

    </form>
  );
}
