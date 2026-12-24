"use client";

import {
  UserRound,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { logoutAdmin } from "@/app/actions/auth";

export default function AdminUserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-xl p-1.5 outline-none transition hover:bg-white/15">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-white text-sm font-bold text-[#4680ff]">
            A
          </AvatarFallback>
        </Avatar>

        <div className="hidden text-left sm:block">
          <p className="text-xs font-bold text-white">
            Administrator
          </p>
          <p className="text-[10px] text-white/70">
            Super Admin
          </p>
        </div>

        <ChevronDown size={14} className="hidden text-white/70 sm:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
        <DropdownMenuLabel className="text-xs">
          Akun Administrator
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="cursor-pointer rounded-lg py-2.5">
          <UserRound className="mr-2 h-4 w-4" />
          Profil Saya
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer rounded-lg py-2.5">
          <Settings className="mr-2 h-4 w-4" />
          Pengaturan Akun
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={() => logoutAdmin()}
          className="cursor-pointer rounded-lg py-2.5 text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}