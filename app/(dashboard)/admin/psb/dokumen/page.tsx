import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import DokumenManager, {
  type DokumenWithPendaftar,
} from "@/components/admin/psb/dokumen-manager";

export const metadata = {
  title: "Dokumen PSB | Admin Mansyaul Huda",
};

export default async function PsbDokumenPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: docs, error }, { data: pendaftars }] = await Promise.all([
    supabase.from("psb_dokumen").select("*").order("dibuat_pada", { ascending: false }),
    supabase
      .from("psb_pendaftar")
      .select("id, nama_lengkap, nomor_pendaftaran")
      .order("id", { ascending: false }),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat dokumen PSB</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  const pendaftarMap = new Map<
    number,
    { nama_lengkap: string; nomor_pendaftaran: string }
  >();
  for (const p of pendaftars ?? []) {
    pendaftarMap.set(p.id, {
      nama_lengkap: p.nama_lengkap,
      nomor_pendaftaran: p.nomor_pendaftaran,
    });
  }

  const initialData: DokumenWithPendaftar[] = (docs ?? []).map((d) => {
    const info = pendaftarMap.get(d.pendaftar_id);
    return {
      ...d,
      pendaftar_nama: info?.nama_lengkap ?? `Pendaftar #${d.pendaftar_id}`,
      nomor_pendaftaran: info?.nomor_pendaftaran ?? "-",
    };
  });

  return (
    <DokumenManager
      initialData={initialData}
      pendaftarOptions={pendaftars ?? []}
    />
  );
}
