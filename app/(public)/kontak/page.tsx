import { Halaman } from "@/components/public/ui";
import { getPengaturan } from "@/lib/public/data";
import FormKontak from "./form";

export default async function Kontak() {
  const d = await getPengaturan();
  return (
    <Halaman judul="Kontak">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-3">
          <p>{d.alamat}</p>
          {d.nomor_whatsapp && <a className="block underline" href={`https://wa.me/${d.nomor_whatsapp.replace(/\D/g, "")}`}>WhatsApp: {d.nomor_whatsapp}</a>}
          {d.email_kontak && <a className="block underline" href={`mailto:${d.email_kontak}`}>{d.email_kontak}</a>}
          {d.maps_embed_url?.startsWith("https://www.google.com/maps/embed") && (
            <iframe src={d.maps_embed_url} title="Peta pondok" loading="lazy" className="h-72 w-full rounded border-0" />
          )}
        </div>
        <FormKontak />
      </div>
    </Halaman>
  );
}
