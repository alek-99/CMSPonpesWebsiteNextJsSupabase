
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getAdmin } from "@/lib/supabase/admin";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminLoginContent() {
  const admin = await getAdmin();

  if (admin) {
    redirect("/admin/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f3] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#19372d] text-[#c9a653] shadow-lg">
            <span className="text-2xl font-bold">MH</span>
          </div>

          <h1 className="text-xl font-bold tracking-wide text-[#19372d]">
            PONDOK PESANTREN
          </h1>

          <p className="text-sm font-semibold tracking-widest text-[#c9a653]">
            SALAFI MANSYAUL HUDA
          </p>
        </div>

        <LoginForm />

        <p className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Mansyaul Huda. All rights reserved.
        </p>
      </div>
    </main>
  );
}

function LoginFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f3]">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#19372d] border-t-transparent" />
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <AdminLoginContent />
    </Suspense>
  );
}