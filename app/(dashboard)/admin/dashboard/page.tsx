
import type { Metadata } from "next";
import { Suspense } from "react";

import AdminStats from "@/components/admin/AdminStats";

export const metadata: Metadata = {
  title: "Dashboard Admin | Ponpes Mansyaul Huda",
  description: "Dashboard monitoring administrator Ponpes Mansyaul Huda.",
};

function DashboardFallback() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-48 rounded-lg bg-slate-200" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-lg bg-slate-200"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="h-64 rounded-lg bg-slate-200 xl:col-span-2" />
        <div className="h-64 rounded-lg bg-slate-200" />
      </div>

      <div className="h-72 rounded-lg bg-slate-200" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminStats />
    </Suspense>
  );
}
