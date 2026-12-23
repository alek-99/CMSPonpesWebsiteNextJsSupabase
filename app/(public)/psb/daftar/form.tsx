"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { daftarPsb } from "@/app/actions/public";
import { Isian, tombol } from "@/components/public/ui";

const langkah = ["Data santri", "Data wali", "Dokumen", "Konfirmasi"];

export default function FormPsb() {
  const [hasil, kirim, proses] = useActionState(daftarPsb, {});
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLFormElement>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const isian = ref.current!.querySelectorAll<HTMLInputElement>(`[data-step="${step}"] :is(input, textarea)`);
    if (![...isian].every((i) => i.reportValidity())) return;
    if (step < 3) return setStep(step + 1);
    const data = new FormData(ref.current!);
    startTransition(() => kirim(data));
  }

  if (hasil.sukses)
    return (
      <div className="rounded border-2 border-[#D9B45A] p-6">
        <p>Pendaftaran berhasil. Simpan nomor ini untuk cek status:</p>
        <p className="mt-2 text-3xl font-bold">{hasil.sukses}</p>
      </div>
    );

  const panel = (n: number) => (step === n ? "space-y-4" : "hidden");
  return (
    <form ref={ref} onSubmit={submit} noValidate className="max-w-xl space-y-6">
      <p className="font-semibold">Langkah {step + 1} dari 4: {langkah[step]}</p>
      <div data-step="0" className={panel(0)}>
        <Isian label="Nama lengkap" name="nama_lengkap" />
        <Isian label="Tempat lahir" name="tempat_lahir" />
        <Isian label="Tanggal lahir" name="tanggal_lahir" type="date" />
        <Isian label="Alamat" name="alamat" type="area" />
        <Isian label="Asal sekolah" name="asal_sekolah" />
      </div>
      <div data-step="1" className={panel(1)}>
        <Isian label="Nama ayah" name="nama_ayah" />
        <Isian label="Nama ibu" name="nama_ibu" />
        <Isian label="Alamat wali" name="alamat_wali" type="area" />
        <Isian label="Nomor HP/WhatsApp wali" name="no_hp_wali" type="tel" />
      </div>
      <div data-step="2" className={panel(2)}>
        {[["akta_kelahiran", "Akta kelahiran"], ["kartu_keluarga", "Kartu keluarga"]].map(([n, l]) => (
          <label key={n} className="block text-sm font-medium">
            {l} (PDF/JPG/PNG, maks. 2 MB)
            <input type="file" name={n} required accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block" />
          </label>
        ))}
      </div>
      <div data-step="3" className={panel(3)}>
        <label className="flex gap-3 text-sm">
          <input type="checkbox" name="persetujuan" required />
          Saya orang tua/wali menyatakan data ini benar dan menyetujui data serta dokumen anak
          diproses untuk keperluan pendaftaran santri.
        </label>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      {hasil.error && <p role="alert" className="text-red-700">{hasil.error}</p>}
      <div className="flex gap-3">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="underline">Kembali</button>}
        <button disabled={proses} className={tombol}>
          {step < 3 ? "Lanjut" : proses ? "Mengirim..." : "Kirim pendaftaran"}
        </button>
      </div>
    </form>
  );
}
