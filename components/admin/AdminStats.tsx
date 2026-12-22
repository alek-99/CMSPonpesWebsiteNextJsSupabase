
import {
  Users,
  Newspaper,
  Images,
  GraduationCap,
  ArrowUpRight,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const stats = [
  {
    title: "Total Pendaftar",
    value: "128",
    description: "Seluruh pendaftar PSB",
    icon: GraduationCap,
    color: "bg-blue-50 text-blue-600",
    trend: "+12%",
  },
  {
    title: "Berita & Artikel",
    value: "24",
    description: "Artikel dipublikasikan",
    icon: Newspaper,
    color: "bg-amber-50 text-amber-600",
    trend: "+4",
  },
  {
    title: "Foto Galeri",
    value: "86",
    description: "Dokumentasi pondok",
    icon: Images,
    color: "bg-purple-50 text-purple-600",
    trend: "+8",
  },
  {
    title: "Pesan Masuk",
    value: "12",
    description: "Pesan belum dibaca",
    icon: Users,
    color: "bg-emerald-50 text-emerald-600",
    trend: "+3",
  },
];

export default function AdminStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card
            key={stat.title}
            className="rounded-xl border-slate-200/80 shadow-none transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#19372D]">
                    {stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <p className="text-[11px] text-slate-400">
                  {stat.description}
                </p>

                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                  <ArrowUpRight size={13} />
                  {stat.trend}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
