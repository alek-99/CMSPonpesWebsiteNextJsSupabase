import Link from "next/link";
import { Halaman, tombol } from "@/components/public/ui";
import { periodeAktif, tanggal } from "@/lib/public/util";

export default async function InfoPsb() {
  const p = await periodeAktif();
  return (
    <Halaman judul="Penerimaan Santri Baru">
      {!p ? <p>Pendaftaran belum dibuka. Silakan cek kembali nanti.</p> : (
        <div className="space-y-5">
          <h2 className="text-2xl font-bold">{p.nama_periode} ({p.tahun_ajaran})</h2>
          <p>{tanggal(p.tanggal_mulai)} sampai {tanggal(p.tanggal_selesai)}</p>
          <p className="whitespace-pre-line">{p.deskripsi}</p>
          <h3 className="text-xl font-bold">Persyaratan</h3>
          <p className="whitespace-pre-line">{p.persyaratan}</p>
          <Link href="/psb/daftar" className={`${tombol} inline-block`}>Daftar santri baru</Link>
        </div>
      )}
      <Link href="/psb/cek-status" className="mt-6 block underline">Cek status pendaftaran</Link>
    </Halaman>
  );
}
