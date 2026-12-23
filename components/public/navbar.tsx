
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Menu as MenuIcon,
  X,
  ChevronRight,
} from "lucide-react";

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
  const [menuBuka, setMenuBuka] = useState(false);

  const aktif = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050505] text-white shadow-lg shadow-black/20">

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-8">

        {/* LOGO DAN IDENTITAS */}
        <Link
          href="/"
          onClick={() => setMenuBuka(false)}
          className="group flex min-w-0 items-center gap-3"
        >
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black">
            <Image
              src="/logo.png"
              alt={`Logo ${nama}`}
              fill
              priority
              sizes="44px"
              className="object-contain"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate font-[family-name:var(--font-amiri)] text-lg font-bold leading-tight text-white transition group-hover:text-[#D9B45A] sm:text-xl">
              {nama}
            </p>
            <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-white/50 sm:text-[10px]">
              Pondok Pesantren
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-1 md:flex">
          {menu.map(([href, label]) => {
            const isActive = aktif(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3 py-3 text-[13px] font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#D9B45A]"
                    : "text-white/80 hover:text-[#D9B45A]"
                }`}
              >
                {label}

                <span
                  className={`absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-[#D9B45A] transition-all duration-300 ${
                    isActive
                      ? "scale-x-100 opacity-100"
                      : "scale-x-0 opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          aria-label={menuBuka ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuBuka}
          onClick={() => setMenuBuka(!menuBuka)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white transition hover:border-[#D9B45A] hover:text-[#D9B45A] md:hidden"
        >
          {menuBuka ? <X size={21} /> : <MenuIcon size={21} />}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
          menuBuka
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <nav className="border-t border-white/10 bg-[#050505] px-5 py-3">
            {menu.map(([href, label]) => {
              const isActive = aktif(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuBuka(false)}
                  className={`flex items-center justify-between border-b border-white/[0.07] py-3.5 text-sm font-medium transition last:border-0 ${
                    isActive
                      ? "text-[#D9B45A]"
                      : "text-white/80 hover:text-[#D9B45A]"
                  }`}
                >
                  {label}

                  <ChevronRight
                    size={16}
                    className={isActive ? "text-[#D9B45A]" : "text-white/30"}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
