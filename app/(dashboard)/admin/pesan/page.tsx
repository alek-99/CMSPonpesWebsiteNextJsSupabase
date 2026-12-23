import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import PesanManager from "@/components/admin/pesan/pesan-manager";
import type { KontakPesan } from "@/app/actions/kontak-pesan";

export const metadata = {
  title: "Pesan Kontak | Admin Mansyaul Huda",
};

export default async function PesanPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("kontak_pesan")
    .select("*")
    .order("dibuat_pada", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat pesan kontak</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  return <PesanManager initialData={(data ?? []) as KontakPesan[]} />;
}
