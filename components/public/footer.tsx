import Link from "next/link";

export default function Footer({ data }: { data: Record<string, string> }) {
  return (
    <footer className="bg-[#0F3D33] text-white/85">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm md:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-amiri)] text-xl font-bold text-white">
            {data.nama_pondok || "Pondok Pesantren Salafi Mansyaul Huda"}
          </p>
          <p className="mt-2">{data.deskripsi_singkat}</p>
        </div>
        <address className="not-italic">
          <p>{data.alamat}</p>
          {data.nomor_whatsapp && <p className="mt-2">WhatsApp: {data.nomor_whatsapp}</p>}
          {data.email_kontak && <p>Email: {data.email_kontak}</p>}
        </address>
        <div className="flex flex-col gap-2">
          <Link href="/psb/daftar" className="hover:underline">Daftar santri baru</Link>
          <Link href="/psb/cek-status" className="hover:underline">Cek status pendaftaran</Link>
        </div>
      </div>
    </footer>
  );
}
