
import {
  ArrowUpRight,
  CalendarDays,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Plus,
  Clock,
} from "lucide-react";

import Link from "next/link";

import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import AdminStats from "@/components/admin/AdminStats";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const activities = [
  {
    title: "Pendaftaran santri baru",
    description: "Pendaftar baru telah masuk",
    time: "10 menit lalu",
    icon: GraduationCap,
  },
  {
    title: "Artikel baru dipublikasikan",
    description: "Kegiatan Pondok Pesantren",
    time: "1 jam lalu",
    icon: FileText,
  },
  {
    title: "Foto galeri ditambahkan",
    description: "Dokumentasi kegiatan pondok",
    time: "3 jam lalu",
    icon: ImageIcon,
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1600px]">
      <AdminBreadcrumb />

      {/* WELCOME */}
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-[#B18D3D]">
            Overview Dashboard
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#19372D] sm:text-3xl">
            Selamat Datang, Administrator!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kelola website dan penerimaan santri baru
            Pondok Pesantren Mansyaul Huda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="h-10 border-slate-200 bg-white text-xs"
            asChild
          >
            <Link href="/">
              Lihat Website
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>

          <Button
            className="h-10 bg-[#19372D] text-xs text-white hover:bg-[#244B3D]"
            asChild
          >
            <Link href="/admin/berita">
              <Plus className="mr-2 h-4 w-4" />
              Tambah Berita
            </Link>
          </Button>
        </div>
      </section>

      {/* STATS */}
      <AdminStats />

      {/* CONTENT GRID */}
      <div className="mt-7 grid gap-6 xl:grid-cols-3">
        {/* ACTIVITY */}
        <Card className="rounded-xl border-slate-200/80 shadow-none xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-[#19372D]">
                Aktivitas Terbaru
              </CardTitle>
              <p className="mt-1 text-xs text-slate-400">
                Ringkasan aktivitas website
              </p>
            </div>

            <Button variant="ghost" size="sm" className="text-xs text-[#19372D]">
              Lihat Semua
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <div className="space-y-5">
              {activities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div key={activity.title}>
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F4F1] text-[#19372D]">
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">
                          {activity.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {activity.description}
                        </p>
                      </div>

                      <div className="hidden items-center gap-1 text-[11px] text-slate-400 sm:flex">
                        <Clock size={12} />
                        {activity.time}
                      </div>
                    </div>

                    {index !== activities.length - 1 && (
                      <div className="ml-[54px] mt-5 h-px bg-slate-100" />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* PSB STATUS */}
        <Card className="rounded-xl border-slate-200/80 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-bold text-[#19372D]">
              Periode PSB
            </CardTitle>
            <p className="text-xs text-slate-400">
              Status penerimaan santri baru
            </p>
          </CardHeader>

          <CardContent>
            <div className="rounded-xl bg-[#F1F5F2] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Status Periode
                </span>

                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                  Aktif
                </Badge>
              </div>

              <h3 className="mt-4 text-xl font-bold text-[#19372D]">
                PSB 2026/2027
              </h3>

              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  01 Januari - 30 Juni 2027
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <GraduationCap size={15} />
                  128 Calon Santri
                </div>
              </div>
            </div>

            <Button
              className="mt-4 w-full bg-[#19372D] text-xs hover:bg-[#244B3D]"
              asChild
            >
              <Link href="/admin/psb/pendaftar">
                Kelola Pendaftar
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* QUICK ACCESS */}
      <section className="mt-7">
        <h2 className="mb-4 text-sm font-bold text-[#19372D]">
          Akses Cepat
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Kelola Berita",
              href: "/admin/berita",
              icon: FileText,
            },
            {
              label: "Data Pendaftar",
              href: "/admin/psb/pendaftar",
              icon: GraduationCap,
            },
            {
              label: "Kelola Galeri",
              href: "/admin/galeri",
              icon: ImageIcon,
            },
            {
              label: "Pengaturan",
              href: "/admin/pengaturan",
              icon: CalendarDays,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-[#C9A653] hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#F1F5F2] p-2.5 text-[#19372D]">
                    <Icon size={18} />
                  </div>

                  <span className="text-xs font-semibold text-slate-600">
                    {item.label}
                  </span>
                </div>

                <ArrowUpRight size={16} className="text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
