"use client";

import { Suspense, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import AdminMobileNavigation from "./AdminMobileNavigation";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#f4f7fa]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Suspense fallback={null}>
          <AdminSidebar />
        </Suspense>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden">
          <Suspense fallback={null}>
            <AdminSidebar
              open={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
            />
          </Suspense>
        </div>
      )}

      {/* Main Application */}
      <div className="min-h-dvh lg:pl-[270px]">
        <AdminTopbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100dvh-68px)] px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:pb-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <Suspense fallback={null}>
        <AdminMobileNavigation />
      </Suspense>
    </div>
  );
}