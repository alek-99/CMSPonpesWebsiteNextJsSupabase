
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
      <DropdownMenuTrigger className="flex items-center gap-3 rounded-xl p-1.5 outline-none transition hover:bg-slate-50">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-[#19372D] text-sm font-bold text-white">
            A
          </AvatarFallback>
        </Avatar>

        <div className="hidden text-left sm:block">
          <p className="text-xs font-semibold text-slate-800">
            Administrator
          </p>
          <p className="text-[11px] text-slate-400">
            Super Admin
          </p>
        </div>

        <ChevronDown size={15} className="text-slate-400" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          Akun Administrator
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem>
          <UserRound className="mr-2 h-4 w-4" />
          Profil Saya
        </DropdownMenuItem>

        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          Pengaturan Akun
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={() => logoutAdmin()}
          className="text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
