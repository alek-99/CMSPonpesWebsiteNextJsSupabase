
"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7F6]">
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>

      {sidebarOpen && (
        <div className="lg:hidden">
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="fixed inset-0 z-40 bg-black/50"
          />

          <AdminSidebar
            open
            onClose={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="min-h-screen lg:pl-[270px]">
        <AdminTopbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-76px)] p-4 sm:p-6 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}
