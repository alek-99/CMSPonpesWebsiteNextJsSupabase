"use client";

import { Menu, Bell, Globe, Search } from "lucide-react";
import Link from "next/link";
import AdminUserMenu from "./AdminUserMenu";
import { ScrambleText } from "./AdminEffects";

interface AdminTopbarProps {
  onMenuClick: () => void;
}

export default function AdminTopbar({
  onMenuClick,
}: AdminTopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between bg-[#4680ff] px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Buka navigasi"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="text-[10px] font-medium text-white/70">
            MANSYAUL HUDA
          </p>
          <p className="text-sm font-bold text-white">
            <ScrambleText text="Admin Panel" />
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/"
          target="_blank"
          aria-label="Lihat website"
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-white hover:bg-white/15 sm:flex"
        >
          <Globe size={19} />
        </Link>

        <button
          aria-label="Notifikasi"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-white hover:bg-white/15"
        >
          <Bell size={19} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </button>

        <div className="mx-1 h-7 w-px bg-white/30" />

        <AdminUserMenu />
      </div>
    </header>
  );
}