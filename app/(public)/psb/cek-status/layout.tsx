import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cek Status Pendaftaran PSB",
  description:
    "Cek status verifikasi dan penerimaan santri baru Pondok Pesantren Salafi Mansyaul Huda.",
  alternates: {
    canonical: "/psb/cek-status",
  },
};

export default function CekStatusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
