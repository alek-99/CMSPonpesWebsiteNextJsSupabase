import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import PeriodeManager from "@/components/admin/psb/periode-manager";
import type { PsbPeriode } from "@/app/actions/psb-periode";

export const metadata = {
  title: "Periode PSB | Admin Mansyaul Huda",
};

export default async function PsbPeriodePage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: periodes, error }, { data: pendaftars }] = await Promise.all([
    supabase.from("psb_periode").select("*").order("id", { ascending: false }),
    supabase.from("psb_pendaftar").select("periode_id"),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat periode PSB</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  const countMap = new Map<number, number>();
  for (const p of pendaftars ?? []) {
    countMap.set(p.periode_id, (countMap.get(p.periode_id) ?? 0) + 1);
  }

  const initialData: PsbPeriode[] = (periodes ?? []).map((p) => ({
    ...p,
    pendaftar_count: countMap.get(p.id) ?? 0,
  }));

  return <PeriodeManager initialData={initialData} />;
}
