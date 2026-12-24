"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Images,
  GraduationCap,
  Menu,
  X,
  Landmark,
  ClipboardList,
  Tags,
  FileCheck2,
  MessageSquare,
  Settings,
} from "lucide-react";
const mainItems = [
  {
    label: "Beranda",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Berita",
    href: "/admin/berita",
    icon: Newspaper,
  },
  {
    label: "Galeri",
    href: "/admin/galeri",
    icon: Images,
  },
  {
    label: "PSB",
    href: "/admin/psb/pendaftar",
    icon: GraduationCap,
  },
];
const moreItems = [
  { label: "Profil Pondok", href: "/admin/profil", icon: Landmark },
  { label: "Kategori Berita", href: "/admin/kategori", icon: ClipboardList },
  { label: "Tag Berita", href: "/admin/tag", icon: Tags },
  { label: "Periode PSB", href: "/admin/psb/periode", icon: ClipboardList },
  { label: "Dokumen PSB", href: "/admin/psb/dokumen", icon: FileCheck2 },
  { label: "Pesan Kontak", href: "/admin/pesan", icon: MessageSquare },
  { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
];
export default function AdminMobileNavigation() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/admin/dashboard" && pathname.startsWith(href + "/"));
  const moreActive = moreItems.some((item) => isActive(item.href));
  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMoreOpen(false)}
        />
      )}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-50 rounded-t-[24px]
          border-t border-slate-100 bg-white px-5 pb-8 pt-4
          shadow-[0_-10px_40px_rgba(0,0,0,0.12)]
          transition-transform duration-300 lg:hidden
          ${moreOpen ? "translate-y-0" : "translate-y-full"}
        `}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#4680ff]">
              Menu Administrasi
            </p>
            <p className="text-[11px] text-slate-400">
              Kelola website Mansyaul Huda
            </p>
          </div>
          <button
            onClick={() => setMoreOpen(false)}
            className="rounded-full bg-slate-100 p-2 text-slate-500"
          >
            <X size={18} />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {moreItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`
                  flex flex-col items-center justify-center gap-2
                  rounded-2xl border p-3 text-center transition
                  ${
                    active
                      ? "border-[#4680ff]/30 bg-[#4680ff]/10 text-[#4680ff]"
                      : "border-slate-100 bg-slate-50 text-slate-500"
                  }
                `}
              >
                <Icon size={21} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-100 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-1 py-1.5"
              >
                <div
                  className={`
                    flex h-8 w-12 items-center justify-center rounded-full
                    transition
                    ${active ? "bg-[#4680ff] text-[#ffffff]" : "text-slate-400"}
                  `}
                >
                  <Icon size={19} />
                </div>

                <span
                  className={`text-[10px] ${
                    active
                      ? "font-bold text-[#4680ff]"
                      : "font-medium text-slate-400"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}

          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className="flex flex-col items-center gap-1 py-1.5"
          >
            <div
              className={`
                flex h-8 w-12 items-center justify-center rounded-full
                ${moreOpen || moreActive ? "bg-[#4680ff] text-[#ffffff]" : "text-slate-400"}
              `}
            >
              <Menu size={19} />
            </div>

            <span
              className={`text-[10px] ${
                moreOpen || moreActive
                  ? "font-bold text-[#4680ff]"
                  : "font-medium text-slate-400"
              }`}
            >
              Lainnya
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}