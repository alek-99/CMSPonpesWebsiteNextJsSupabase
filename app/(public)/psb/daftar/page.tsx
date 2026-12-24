import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { Halaman } from "@/components/public/ui";
import { periodeAktif } from "@/lib/public/util";
import FormPsb from "./form";

export const metadata: Metadata = buildPageMetadata({
  title: "Formulir Pendaftaran Santri Baru (PSB)",
  description:
    "Daftar online calon santri baru Pondok Pesantren Salafi Mansyaul Huda.",
  path: "/psb/daftar",
});

export default async function Daftar() {
  if (!(await periodeAktif())) redirect("/psb");
  return <>
    <FormPsb />
    </>;
}
