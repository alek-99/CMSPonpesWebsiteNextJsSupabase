import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Halaman } from "@/components/public/ui";
import { periodeAktif } from "@/lib/public/util";
import FormPsb from "./form";

export const metadata: Metadata = {
  title: "Formulir Pendaftaran Santri Baru (PSB)",
  description:
    "Daftar online calon santri baru Pondok Pesantren Salafi Mansyaul Huda.",
  alternates: {
    canonical: "/psb/daftar",
  },
};

export default async function Daftar() {
  if (!(await periodeAktif())) redirect("/psb");
  return <>
    <FormPsb />
    </>;
}
