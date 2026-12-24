"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrambleText } from "./AdminEffects";
import {
  LayoutDashboard,
  Newspaper,
  Images,
  GraduationCap,
  ClipboardList,
  Settings,
  Landmark,
  MessageSquare,
  Tags,
  FileCheck2,
  ShieldCheck,
  ChevronRight,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "MENU UTAMA",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "MANAJEMEN WEBSITE",
    items: [
      { label: "Profil Pondok", href: "/admin/profil", icon: Landmark },
      { label: "Berita & Artikel", href: "/admin/berita", icon: Newspaper },
      { label: "Kategori Berita", href: "/admin/kategori", icon: ClipboardList },
      { label: "Tag Berita", href: "/admin/tag", icon: Tags },
      { label: "Galeri", href: "/admin/galeri", icon: Images },
    ],
  },
  {
    title: "PENERIMAAN SANTRI BARU",
    items: [
      { label: "Periode PSB", href: "/admin/psb/periode", icon: ClipboardList },
      { label: "Data Pendaftar", href: "/admin/psb/pendaftar", icon: GraduationCap },
      { label: "Dokumen PSB", href: "/admin/psb/dokumen", icon: FileCheck2 },
      { label: "Pesan Kontak", href: "/admin/pesan", icon: MessageSquare },
    ],
  },
  {
    title: "PREFERENSI",
    items: [
      { label: "Pengaturan Website", href: "/admin/pengaturan", icon: Settings },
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
    <>
      {open && onClose && (
        <button
          onClick={onClose}
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col
          border-r border-slate-200 bg-white text-slate-700
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 bg-[#4680ff] px-5 text-white">
          <Link
            href="/admin/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="h-10 w-10 overflow-hidden rounded-xl bg-white p-1">
              <img
                src="/logo.png"
                alt="Logo Mansyaul Huda"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-sm font-bold tracking-wide">
                MANSYAUL HUDA
              </p>
              <p className="text-[10px] text-white/70">
                Administration Panel
              </p>
            </div>
          </Link>

          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
            >
              <X size={19} />
            </button>
          )}
        </div>

        <div className="mx-4 mt-5 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4680ff] text-white">
              <ShieldCheck size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold">Administrator</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Super Admin
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6 [scrollbar-width:none]">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[1.3px] text-slate-400">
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
                        flex min-h-11 items-center gap-3 rounded-xl px-3
                        text-[13px] transition
                        ${
                          active
                            ? "bg-[#4680ff] font-semibold text-white shadow-md shadow-blue-200"
                            : "text-slate-600 hover:bg-blue-50 hover:text-[#4680ff]"
                        }
                      `}
                    >
                      <Icon size={18} strokeWidth={active ? 2.3 : 1.8} />
                      <span className="flex-1"><ScrambleText text={item.label} duration={700} /></span>
                      {active && <ChevronRight size={16} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Status Website</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <p className="mt-2 text-xs font-medium text-emerald-600">
              Website Online
            </p>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            Mansyaul Huda CMS © 2026
          </p>
        </div>
      </aside>
    </>
  );
}