"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/collections", label: "Collections" },
  { href: "/realisations", label: "Nos réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E2D9CC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <Link
          href="/"
          className="font-editorial text-2xl sm:text-3xl tracking-tight text-[#1C1917]"
        >
          OLD <span className="text-[#4A3728] font-normal">Ameublement</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm tracking-wide text-[#1C1917]/85">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#B85D3B] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-[#1C1917]"
          aria-label="Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#E2D9CC] bg-[#FAF7F2] px-5 py-6 space-y-4">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block text-base text-[#1C1917] hover:text-[#B85D3B]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
