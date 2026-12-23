
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Newspaper,
  Images,
  GraduationCap,
  ClipboardList,
  Settings,
  Landmark,
  MessageSquare,
  ChevronRight,
  X,
  Tags,
  FileCheck2,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";

const navigation = [
  {
    title: "MENU UTAMA",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "MANAJEMEN WEBSITE",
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
        label: "Tag Berita",
        href: "/admin/tag",
        icon: Tags,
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
        icon: ClipboardList,
      },
      {
        label: "Data Pendaftar",
        href: "/admin/psb/pendaftar",
        icon: GraduationCap,
      },
      {
        label: "Dokumen PSB",
        href: "/admin/psb/dokumen",
        icon: FileCheck2,
      },
      {
        label: "Pesan Kontak",
        href: "/admin/pesan",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "KONFIGURASI",
    items: [
      {
        label: "Pengaturan Website",
        href: "/admin/pengaturan",
        icon: Settings,
      },
    ],
  },
];

interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({
  open = true,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        flex h-dvh w-[270px] flex-col
        overflow-hidden
        bg-black text-white
        transition-transform duration-300 ease-in-out
        ${open ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      {/* BRAND */}
      <div className="flex h-[82px] shrink-0 items-center justify-between px-6">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-3"
          onClick={onClose}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A653] text-[#142E27]">
            <img src="/logo.png" alt="logo" />
          </div>

          <div>
            <h1 className="text-[15px] font-bold tracking-wide">
              MANSYAUL HUDA
            </h1>

            <p className="mt-0.5 text-[10px] tracking-[2px] text-[#ffffff]">
              ADMINISTRATION
            </p>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sidebar"
            className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <Separator className="shrink-0 bg-white/10" />

      {/* ADMIN PROFILE */}
      <div className="mx-4 mt-5 shrink-0 rounded-lg border border-white bg-black p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A653] text-sm font-bold text-white">
            A
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              Administrator
            </p>

            <p className="text-xs text-gray-100">
              Super Admin
            </p>
          </div>

          <div className="ml-auto h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
        </div>
      </div>

      {/* NAVIGATION */}
      <nav
        className="
          mt-5 min-h-0 flex-1
          space-y-5 overflow-y-auto
          px-4 pb-4
          [scrollbar-width:none]
          [-ms-overflow-style:none]
          [&::-webkit-scrollbar]:hidden
        "
      >
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-white">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" &&
                    pathname.startsWith(item.href + "/"));

                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`
                      group relative flex items-center gap-3
                      rounded-lg px-3 py-2.5
                      text-[13px] font-medium
                      transition-all duration-200
                      ${
                        active
                          ? "bg-[#C9A653] text-black shadow-lg shadow-black/10"
                          : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                      }
                    `}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.5 : 1.8}
                      className="shrink-0"
                    />

                    <span className="flex-1">
                      {item.label}
                    </span>

                    {active && (
                      <ChevronRight
                        size={16}
                        strokeWidth={2.5}
                        className="shrink-0"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="mb-3 rounded-lg bg-white/[0.04] p-3">
          <p className="text-xs font-medium text-white/80">
            Website Status
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            <span className="text-[11px] text-white/45">
              Website Online
            </span>
          </div>
        </div>

        <p className="text-center text-[10px] text-white/30">
          © 2026 Mansyaul Huda CMS
        </p>
      </div>
    </aside>
  );
}
