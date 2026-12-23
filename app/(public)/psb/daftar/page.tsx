import { redirect } from "next/navigation";
import { Halaman } from "@/components/public/ui";
import { periodeAktif } from "@/lib/public/util";
import FormPsb from "./form";

export default async function Daftar() {
  if (!(await periodeAktif())) redirect("/psb");
  return <Halaman judul="Formulir pendaftaran"><FormPsb /></Halaman>;
}
