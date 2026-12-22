import { requireAdmin } from "@/lib/supabase/admin";
import AdminSidebar from "@/components/admin/AdminSidebar";

// export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#f5f6f3]">
      <AdminSidebar admin={admin} />

      <div className="min-h-screen pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-white px-8">
          <div>
            <h1 className="text-lg font-bold text-[#19372d]">
              Administrator Panel
            </h1>
            <p className="text-xs text-gray-500">
              CMS Pondok Pesantren Salafi Mansyaul Huda
            </p>
          </div>

          <div className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            Super Admin
          </div>
        </header>

        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}