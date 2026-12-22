import { createClient } from "@/lib/supabase/server";

import {
  Users,
  Newspaper,
  Images,
  ClipboardList,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import Link from "next/link";

// export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: totalPendaftar },
    { count: pendaftarMenunggu },
    { count: totalBerita },
    { count: totalGaleri },
  ] = await Promise.all([
    supabase
      .from("psb_pendaftar")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("psb_pendaftar")
      .select("*", { count: "exact", head: true })
      .eq("status", "menunggu"),

    supabase
      .from("berita")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("galeri_album")
      .select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    {
      title: "Total Pendaftar PSB",
      value: totalPendaftar ?? 0,
      description: "Seluruh pendaftar",
      icon: Users,
      href: "/admin/psb/pendaftar",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Menunggu Verifikasi",
      value: pendaftarMenunggu ?? 0,
      description: "Perlu ditindaklanjuti",
      icon: ClipboardList,
      href: "/admin/psb/pendaftar",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Total Berita",
      value: totalBerita ?? 0,
      description: "Konten berita",
      icon: Newspaper,
      href: "/admin/berita",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Album Galeri",
      value: totalGaleri ?? 0,
      description: "Dokumentasi kegiatan",
      icon: Images,
      href: "/admin/galeri",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Ringkasan pengelolaan website dan PSB Mansyaul Huda.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm text-gray-600">
          <Clock size={16} />
          Panel Administrator
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              href={stat.href}
              key={stat.title}
              className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={23} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-gray-300 transition group-hover:text-[#19372d]"
                />
              </div>

              <div className="mt-5">
                <p className="text-sm text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-1 text-3xl font-bold text-gray-900">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Welcome Section */}
      <div className="overflow-hidden rounded-xl bg-[#19372d] p-7 text-white">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#c9a653]">
            Administrator Control Panel
          </p>

          <h3 className="mt-3 text-2xl font-bold">
            Selamat Datang di CMS Mansyaul Huda
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-gray-300">
            Kelola informasi pondok pesantren, berita kegiatan,
            galeri dokumentasi, dan penerimaan santri baru
            melalui satu dashboard administrator.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin/berita"
              className="rounded-lg bg-[#c9a653] px-5 py-2.5 text-sm font-semibold text-[#19372d] hover:bg-[#d9b968]"
            >
              Kelola Berita
            </Link>

            <Link
              href="/admin/psb/pendaftar"
              className="rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Lihat Pendaftar
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Access */}
      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Akses Cepat
          </h3>

          <p className="text-sm text-gray-500">
            Pintasan untuk pengelolaan website.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Profil Pondok",
              description: "Perbarui informasi dan identitas pondok.",
              href: "/admin/profil",
              icon: Users,
            },
            {
              title: "Kelola Berita",
              description: "Buat dan publikasikan artikel terbaru.",
              href: "/admin/berita",
              icon: Newspaper,
            },
            {
              title: "Galeri Kegiatan",
              description: "Kelola foto dokumentasi kegiatan.",
              href: "/admin/galeri",
              icon: Images,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
                href={item.href}
                key={item.title}
                className="flex items-center gap-4 rounded-xl border bg-white p-5 transition hover:border-[#19372d]/30 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#19372d]/5 text-[#19372d]">
                  <Icon size={21} />
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-xs text-gray-500">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}