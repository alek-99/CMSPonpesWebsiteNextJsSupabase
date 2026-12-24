"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";

const labels: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  profil: "Profil Pondok",
  berita: "Berita & Artikel",
  kategori: "Kategori Berita",
  tag: "Tag Berita",
  galeri: "Galeri",
  psb: "Penerimaan Santri Baru",
  periode: "Periode PSB",
  pendaftar: "Data Pendaftar",
  dokumen: "Dokumen PSB",
  pesan: "Pesan Kontak",
  pengaturan: "Pengaturan Website",
};

function AdminBreadcrumbInner() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  return (
    <div className="mb-7 flex flex-wrap items-center gap-2 text-xs">
      <Link
        href="/admin/dashboard"
        className="flex items-center gap-1.5 text-slate-400 hover:text-[#4680ff]"
      >
        <Home size={14} />
        Home
      </Link>

      {segments.map((segment, index) => (
        <div key={`${segment}-${index}`} className="flex items-center gap-2">
          <ChevronRight size={13} className="text-slate-300" />

          {index === segments.length - 1 ? (
            <span className="font-semibold text-[#4680ff]">
              {labels[segment] || segment}
            </span>
          ) : (
            <span className="text-slate-400">
              {labels[segment] || segment}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AdminBreadcrumb() {
  return (
    <Suspense fallback={<div className="mb-7 h-5" />}>
      <AdminBreadcrumbInner />
    </Suspense>
  );
}