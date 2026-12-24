import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Cek Status Pendaftaran PSB",
  description:
    "Cek status verifikasi dan penerimaan santri baru Pondok Pesantren Salafi Mansyaul Huda.",
  path: "/psb/cek-status",
});

export default function CekStatusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
