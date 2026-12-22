import Link from "next/link";
import {
  LayoutDashboard,
  Newspaper,
  Images,
  GraduationCap,
  ClipboardList,
  Settings,
  LogOut,
  Landmark,
  MessageSquare,
  UserRound,
} from "lucide-react";

import { logoutAdmin } from "@/app/actions/auth";

const navigation = [
  {
    title: "DASHBOARD",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "CMS WEBSITE",
    items: [
      {
        label: "Profil Pondok",
        href: "/admin/profil",
        icon: Landmark,
      },
      {
        label: "Berita & Artikel",
        href: "/admin/berita",
        icon: Newspaper,
      },
      {
        label: "Kategori Berita",
        href: "/admin/kategori",
        icon: ClipboardList,
      },
      {
        label: "Galeri",
        href: "/admin/galeri",
        icon: Images,
      },
    ],
  },
  {
    title: "PENERIMAAN SANTRI BARU",
    items: [
      {
        label: "Periode PSB",
        href: "/admin/psb/periode",
        icon: Settings,
      },
      {
        label: "Data Pendaftar",
        href: "/admin/psb/pendaftar",
        icon: GraduationCap,
      },
      {
        label: "Pesan Kontak",
        href: "/admin/pesan",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "PENGATURAN",
    items: [
      {
        label: "Pengaturan Website",
        href: "/admin/pengaturan",
        icon: Settings,
      },
    ],
  },
];

export default function AdminSidebar({
  admin,
}: {
  admin: {
    nama_lengkap: string;
    email: string;
  };
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b px-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#19372d] text-[#c9a653]">
          <Landmark size={23} />
        </div>

        <div>
          <h2 className="text-sm font-bold text-[#19372d]">
            MANSYAUL HUDA
          </h2>
          <p className="text-xs text-gray-500">Admin CMS</p>
        </div>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-gray-400">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-[#19372d]/5 hover:text-[#19372d]"
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#19372d]/10 text-[#19372d]">
            <UserRound size={20} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-800">
              {admin.nama_lengkap}
            </p>
            <p className="truncate text-xs text-gray-500">
              Super Administrator
            </p>
          </div>
        </div>

        <form action={logoutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}