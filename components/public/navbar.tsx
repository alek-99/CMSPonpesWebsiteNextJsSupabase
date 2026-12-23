"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  ["/", "Beranda"],
  ["/profil", "Profil"],
  ["/psb", "Info PSB"],
  ["/berita", "Berita"],
  ["/galeri", "Galeri"],
  ["/kontak", "Kontak"],
];

export default function Navbar({ nama }: { nama: string }) {
  const path = usePathname();
  const links = menu.map(([href, label]) => {
    const aktif = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={aktif ? "page" : undefined}
        className={`py-2 hover:text-[#D9B45A] ${aktif ? "text-[#D9B45A]" : ""}`}>
        {label}
      </Link>
    );
  });

  return (
    <header className="sticky top-0 z-20 bg-[#0F3D33] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="font-[family-name:var(--font-amiri)] text-xl font-bold">
          {nama}
        </Link>
        <nav className="hidden gap-6 text-sm md:flex">{links}</nav>
        <details key={path} className="md:hidden">
          <summary className="cursor-pointer list-none rounded border border-white/40 px-3 py-1.5 text-sm">
            Menu
          </summary>
          <nav className="absolute inset-x-0 top-full flex flex-col bg-[#0F3D33] px-5 pb-4">
            {links}
          </nav>
        </details>
      </div>
    </header>
  );
}
