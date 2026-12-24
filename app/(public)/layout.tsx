import { Suspense } from "react";
import { Amiri, Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/public/navbar";
import Footer from "@/components/public/footer";
import { getPengaturan } from "@/lib/public/data";

const amiri = Amiri({ subsets: ["latin", "arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

async function PublicNavbar() {
  const data = await getPengaturan();
  return <Navbar nama={data.nama_pondok || "Mansyaul Huda"} />;
}

async function PublicFooter() {
  const data = await getPengaturan();
  return <Footer data={data} />;
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakarta.className} ${amiri.variable} flex min-h-screen flex-col bg-[#FBFCFA] text-[#17251F]`}>
      <Suspense fallback={<div className="h-[68px] bg-[#050505]" />}>
        <PublicNavbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<footer className="h-40 bg-[#111111]" />}>
        <PublicFooter />
      </Suspense>
    </div>
  );
}
