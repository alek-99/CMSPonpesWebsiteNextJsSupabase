import { Amiri, Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/public/navbar";
import Footer from "@/components/public/footer";
import { getPengaturan } from "@/lib/public/data";

const amiri = Amiri({ subsets: ["latin", "arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const data = await getPengaturan();
  return (
    <div className={`${jakarta.className} ${amiri.variable} flex min-h-screen flex-col bg-[#FBFCFA] text-[#17251F]`}>
      <Navbar nama={data.nama_pondok || "Mansyaul Huda"} />
      <main className="flex-1">{children}</main>
      <Footer data={data} />
    </div>
  );
}
