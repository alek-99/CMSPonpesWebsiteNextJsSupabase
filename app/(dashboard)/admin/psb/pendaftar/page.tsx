import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import PendaftarManager from "@/components/admin/psb/pendaftar-manager";
import type { PsbPendaftar } from "@/app/actions/psb-pendaftar";
import type { PsbPeriode } from "@/app/actions/psb-periode";

export const metadata = {
  title: "Data Pendaftar PSB | Admin Mansyaul Huda",
};

export default async function PsbPendaftarPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: pendaftars, error }, { data: periodes }] = await Promise.all([
    supabase
      .from("psb_pendaftar")
      .select("*")
      .order("tanggal_daftar", { ascending: false }),
    supabase.from("psb_periode").select("*").order("id", { ascending: false }),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat data pendaftar</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  return (
    <PendaftarManager
      initialData={(pendaftars ?? []) as PsbPendaftar[]}
      periodes={(periodes ?? []) as PsbPeriode[]}
    />
  );
}
