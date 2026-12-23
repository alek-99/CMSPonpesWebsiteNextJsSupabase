
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";

import ProfilManager from "@/components/admin/profil/profil-manager";

import type { ProfilPonpes } from "@/app/actions/profile-ponpes";



export const metadata = {
  title: "Profil Pondok | Admin Mansyaul Huda",
};

export default async function ProfilPage() {
  await requireAdmin();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profil_ponpes")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("PROFIL QUERY:", error);

    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">
          Gagal memuat data profil
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          {error.message}
        </p>
      </div>
    );
  }

  return (
    <ProfilManager
      initialData={(data ?? []) as ProfilPonpes[]}
    />
  );
}
