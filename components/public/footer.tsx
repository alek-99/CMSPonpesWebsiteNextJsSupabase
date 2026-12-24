
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";

export default function Footer({
  data,
}: {
  data: Record<string, string>;
}) {
  const namaPondok =
    data.nama_pondok || "Pondok Pesantren Mansyaul Huda";

  const rawWhatsapp = data.nomor_whatsapp?.replace(/\D/g, "") ?? "";
  const whatsapp = rawWhatsapp.startsWith("0")
    ? `62${rawWhatsapp.slice(1)}`
    : rawWhatsapp;

  const facebook = data.link_facebook || data.facebook;
  const instagram = data.link_instagram || data.instagram;
  const youtube = data.link_youtube || data.youtube;

  const navigasi = [
    ["Beranda", "/"],
    ["Profil Pondok", "/profil"],
    ["Berita", "/berita"],
    ["Galeri", "/galeri"],
    ["Informasi PSB", "/psb"],
    ["Kontak", "/kontak"],
  ];

  const layanan = [
    ["Pendaftaran Santri Baru", "/psb/daftar"],
    ["Cek Status Pendaftaran", "/psb/cek-status"],
    ["Informasi Pendaftaran", "/psb"],
  ];

  return (
    <footer className="bg-[#111111] text-white">
      {/* INFORMASI KONTAK BAGIAN ATAS */}
      <div className="border-b border-white/[0.08]">
        <div className="mx-auto grid max-w-7xl md:grid-cols-3">
          {/* Kontak */}
          <div className="border-b border-white/[0.08] px-6 py-8 md:border-b-0 md:border-r md:px-10 md:py-9">
            <h3 className="mb-3 text-xs font-semibold text-[#C45B68]">
              Hubungi Kami
            </h3>

            <div className="space-y-2 text-sm text-white/75">
              {data.email_kontak && (
                <p>
                  Email :{" "}
                  <a
                    href={`mailto:${data.email_kontak}`}
                    className="transition hover:text-white"
                  >
                    {data.email_kontak}
                  </a>
                </p>
              )}

              {data.nomor_whatsapp && (
                <p>
                  Nomor Telepon :{" "}
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    {data.nomor_whatsapp}
                  </a>
                </p>
              )}

              {!data.email_kontak && !data.nomor_whatsapp && (
                <p className="text-white/45">Kontak belum tersedia.</p>
              )}
            </div>
          </div>

          {/* Alamat */}
          <div className="border-b border-white/[0.08] px-6 py-8 md:border-b-0 md:border-r md:px-10 md:py-9">
            <h3 className="mb-3 text-xs font-semibold text-[#C45B68]">
              Alamat Pondok
            </h3>

            <p className="max-w-sm text-sm leading-6 text-white/75">
              {data.alamat || "Alamat pondok belum tersedia."}
            </p>
          </div>

          {/* Jam Operasional */}
          <div className="px-6 py-8 md:px-10 md:py-9">
            <h3 className="mb-3 text-xs font-semibold text-[#C45B68]">
              Jam Pelayanan
            </h3>

            <p className="text-sm leading-6 text-white/75">
              {data.jam_operasional || "Senin - Sabtu"}
            </p>

            <p className="text-sm leading-6 text-white/75">
              {data.jam_pelayanan || "08.00 - 16.00 WIB"}
            </p>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-12">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 md:gap-10">

          {/* INFORMASI PONDOK */}
          <div>
            <h3 className="mb-5 text-xs font-semibold text-[#C45B68]">
              Tentang Pondok
            </h3>

            <ul className="space-y-2.5 text-xs leading-5 text-white/45 md:text-sm">
              <li>
                <Link href="/profil" className="transition hover:text-white">
                  Profil Pondok
                </Link>
              </li>
              <li>
                <Link href="/profil" className="transition hover:text-white">
                  Sejarah Pondok
                </Link>
              </li>
              <li>
                <Link href="/profil" className="transition hover:text-white">
                  Visi dan Misi
                </Link>
              </li>
              <li>
                <Link href="/berita" className="transition hover:text-white">
                  Berita dan Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="transition hover:text-white">
                  Galeri Pondok
                </Link>
              </li>
            </ul>
          </div>

          {/* NAVIGASI */}
          <div>
            <h3 className="mb-5 text-xs font-semibold text-[#C45B68]">
              Navigasi
            </h3>

            <ul className="space-y-2.5 text-xs leading-5 text-white/45 md:text-sm">
              {navigasi.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="transition hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* MEDIA SOSIAL */}
          <div>
            <h3 className="mb-5 text-xs font-semibold text-[#C45B68]">
              Ikuti Kami
            </h3>

            <ul className="space-y-3 text-xs text-white/45 md:text-sm">
              {facebook && (
                <li>
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-white"
                  >
                    <FaFacebookF size={13} />
                    Facebook
                  </a>
                </li>
              )}

              {instagram && (
                <li>
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-white"
                  >
                    <FaInstagram size={13} />
                    Instagram
                  </a>
                </li>
              )}

              {youtube && (
                <li>
                  <a
                    href={youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-white"
                  >
                    <FaYoutube size={13} />
                    YouTube
                  </a>
                </li>
              )}

              {whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-white"
                  >
                    <FaWhatsapp size={14} />
                    WhatsApp
                  </a>
                </li>
              )}

              {!facebook &&
                !instagram &&
                !youtube &&
                !whatsapp && (
                  <li>Media sosial belum tersedia.</li>
                )}
            </ul>
          </div>

          {/* LAYANAN */}
          <div>
            <h3 className="mb-5 text-xs font-semibold text-[#C45B68]">
              Layanan Santri
            </h3>

            <ul className="space-y-2.5 text-xs leading-5 text-white/45 md:text-sm">
              {layanan.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="transition hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {data.deskripsi_singkat && (
              <p className="mt-5 text-xs leading-6 text-white/35">
                {data.deskripsi_singkat}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/[0.08] bg-[#0B0B0B]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-6 py-5 text-[11px] text-white/35 md:flex-row md:items-center md:px-10">
          <p>
            {data.footer_text ||
              `© ${new Date().getFullYear()} ${namaPondok}. All Rights Reserved.`}
          </p>

          <p>
            Menuntut Ilmu, Membentuk Generasi Berakhlakul Karimah.
          </p>
        </div>
      </div>
    </footer>
  );
}
