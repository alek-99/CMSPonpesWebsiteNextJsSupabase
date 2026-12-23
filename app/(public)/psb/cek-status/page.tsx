"use client";

import { startTransition, useActionState } from "react";
import { cekStatus } from "@/app/actions/public";
import { Halaman, Isian, tombol } from "@/components/public/ui";

const label: Record<string, string> = {
  menunggu: "Menunggu pemeriksaan", diverifikasi: "Sedang diperiksa",
  diterima: "Diterima", ditolak: "Ditolak", daftar_ulang: "Daftar ulang",
};

export default function CekStatus() {
  const [hasil, cek, proses] = useActionState(cekStatus, {});
  return (
    <Halaman judul="Cek status pendaftaran">
      <form className="max-w-md space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => cek(data));
      }}>
        <Isian label="Nomor pendaftaran" name="nomor" />
        <Isian label="Nomor HP wali" name="no_hp" type="tel" />
        <button disabled={proses} className={tombol}>{proses ? "Mencari..." : "Cek status"}</button>
      </form>
      {hasil.error && <p role="alert" className="mt-5 text-red-700">{hasil.error}</p>}
      {hasil.status && (
        <div className="mt-6 max-w-md rounded border-2 border-[#D9B45A] p-5">
          <p>{hasil.nama}</p>
          <p className="text-2xl font-bold">{label[hasil.status] ?? hasil.status}</p>
          {hasil.alasan && <p className="mt-2">Alasan: {hasil.alasan}</p>}
        </div>
      )}
    </Halaman>
  );
}
