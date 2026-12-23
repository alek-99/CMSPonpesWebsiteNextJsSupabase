"use client";

import { startTransition, useActionState } from "react";
import { kirimPesan } from "@/app/actions/public";
import { Isian, tombol } from "@/components/public/ui";

export default function FormKontak() {
  const [hasil, kirim, proses] = useActionState(kirimPesan, {});
  if (hasil.sukses) return <p role="status">{hasil.sukses}</p>;
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => kirim(data));
    }}>
      <Isian label="Nama" name="nama" />
      <Isian label="Email" name="email" type="email" required={false} />
      <Isian label="Nomor HP" name="no_hp" type="tel" required={false} />
      <Isian label="Subjek" name="subjek" />
      <Isian label="Pesan" name="pesan" type="area" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      {hasil.error && <p role="alert" className="text-red-700">{hasil.error}</p>}
      <button disabled={proses} className={tombol}>{proses ? "Mengirim..." : "Kirim pesan"}</button>
    </form>
  );
}
