"use client";

import { useActionState, useState } from "react";
import { loginAdmin, type AuthState } from "@/app/actions/auth";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Landmark,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const initialState: AuthState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAdmin,
    initialState
  );

  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card className="w-full max-w-md border border-gray-200 shadow-xl shadow-gray-200/50">
      <CardHeader className="space-y-4 pb-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#19372d] text-[#c9a653]">
          <Landmark size={28} />
        </div>

        <div className="space-y-2">
          <CardTitle className="text-2xl font-bold tracking-tight text-[#19372d]">
            Selamat Datang
          </CardTitle>

          <CardDescription className="text-sm leading-relaxed">
            Silakan masuk menggunakan akun administrator
            untuk mengelola CMS Mansyaul Huda.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email Administrator</Label>

            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@mansyaulhuda.sch.id"
                autoComplete="username"
                required
                disabled={pending}
                className="h-12 pl-10 focus-visible:ring-[#19372d]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <div className="relative">
              <LockKeyhole
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />

              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
                disabled={pending}
                className="h-12 pl-10 pr-12 focus-visible:ring-[#19372d]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={pending}
            className="h-12 w-full bg-[#19372d] font-semibold text-white hover:bg-[#254b3d]"
          >
            {pending ? (
              <>
                <LoaderCircle className="mr-2 animate-spin" size={18} />
                Memverifikasi...
              </>
            ) : (
              "Masuk Dashboard"
            )}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 border-t pt-5 text-xs text-gray-500">
          <ShieldCheck size={15} className="text-green-700" />
          Akses khusus administrator resmi
        </div>
      </CardContent>
    </Card>
  );
}