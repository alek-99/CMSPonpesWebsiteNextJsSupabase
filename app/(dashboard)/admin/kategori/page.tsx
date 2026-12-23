import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import KategoriManager from "@/components/admin/kategori/kategori-manager";
import type { BeritaKategori } from "@/app/actions/berita-kategori";

export const metadata = {
  title: "Kategori Berita | Admin Mansyaul Huda",
};

export default async function KategoriPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("berita_kategori")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Gagal memuat kategori berita</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    );
  }

  return <KategoriManager initialData={(data ?? []) as BeritaKategori[]} />;
}
