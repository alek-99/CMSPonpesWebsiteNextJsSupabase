
"use client";

import {
  Menu,
  Search,
  Bell,
  ExternalLink,
} from "lucide-react";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminUserMenu from "./AdminUserMenu";

interface AdminTopbarProps {
  onMenuClick: () => void;
}

export default function AdminTopbar({
  onMenuClick,
}: AdminTopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden"
        >
          <Menu size={21} />
        </Button>

        <div className="hidden md:block">
          <p className="text-xs text-slate-400">
            Administrator Panel
          </p>
          <p className="text-sm font-semibold text-[#19372D]">
            Content Management System
          </p>
        </div>

        <div className="relative hidden w-[260px] lg:block">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <Input
            placeholder="Cari sesuatu..."
            className="h-10 border-slate-200 bg-slate-50 pl-10 text-xs shadow-none focus-visible:ring-[#C9A653]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="relative text-slate-500"
          aria-label="Notifikasi"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </Button>

        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <Link
          href="/"
          target="_blank"
          className="hidden items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-[#19372D] md:flex"
        >
          <ExternalLink size={15} />
          Lihat Website
        </Link>

        <AdminUserMenu />
      </div>
    </header>
  );
}
