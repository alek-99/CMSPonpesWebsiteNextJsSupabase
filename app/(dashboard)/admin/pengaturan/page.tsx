import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import PengaturanManager from "@/components/admin/pengaturan/pengaturan-manager";
import type { PengaturanItem } from "@/app/actions/pengaturan-website";

export const metadata = {
  title: "Pengaturan Website | Admin Mansyaul Huda",
};

export default async function PengaturanPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pengaturan_website")
    .select("*")
    .order("kunci", { ascending: true });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat pengaturan</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  return <PengaturanManager initialData={(data ?? []) as PengaturanItem[]} />;
}
