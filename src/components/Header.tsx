"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingCart, X } from "lucide-react";
import { OldLogo } from "./OldLogo";
import { useCart } from "./CartContext";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/collections", label: "Collections" },
  { href: "/realisations", label: "Nos réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const router = useRouter();
  const { totalItems, hydrated, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/collections?q=${encodeURIComponent(q)}` : "/collections");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E2D9CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[74px] flex items-center justify-between gap-3">
        <OldLogo />

        <nav className="hidden lg:flex items-center gap-7 text-sm tracking-wide text-[#1C1917]/85">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#B85D3B] transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setMenuOpen(false);
            }}
            className="p-2 rounded-full text-[#1C1917] hover:bg-[#EFE9DF] transition-colors"
            aria-label="Rechercher un modèle"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={openCart}
            className="relative p-2 rounded-full text-[#1C1917] hover:bg-[#EFE9DF] transition-colors"
            aria-label="Ouvrir le panier"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-[#4A3728] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center px-1">
              {hydrated ? totalItems : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen((v) => !v);
              setSearchOpen(false);
            }}
            className="lg:hidden p-2 rounded-full text-[#1C1917] hover:bg-[#EFE9DF] transition-colors"
            aria-label="Menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E2D9CC] bg-[#FAF7F2] px-4 sm:px-8 py-3">
          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto flex items-center gap-2"
          >
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un salon, canapé, fauteuil..."
              className="flex-1 rounded-full border border-[#E2D9CC] bg-white px-4 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#4A3728] text-[#FAF7F2] px-5 py-2 text-sm font-medium hover:bg-[#1C1917] transition-colors"
            >
              Rechercher
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <div className="lg:hidden border-t border-[#E2D9CC] bg-[#FAF7F2] px-5 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block py-1 text-base text-[#1C1917] hover:text-[#B85D3B]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
