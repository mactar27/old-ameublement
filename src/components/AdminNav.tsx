"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LayoutDashboard, LogOut, Package, ShoppingBag } from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
];

export function AdminNav() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2D9CC] bg-white/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Barre supérieure */}
        <div className="h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-8">
            <Link
              href="/admin"
              className="font-editorial text-xl sm:text-2xl font-semibold text-[#4A3728] whitespace-nowrap"
            >
              OLD <span className="font-normal text-[#1C1917]">Admin</span>
            </Link>

            <nav className="hidden md:flex items-center gap-2">
              {ADMIN_LINKS.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#4A3728] text-[#FAF7F2]"
                        : "text-[#57534E] hover:bg-[#EFE9DF] hover:text-[#1C1917]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-[#E2D9CC] px-3 py-1 text-xs text-[#B85D3B] hover:bg-red-50 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3 h-3" />
              <span>Quitter</span>
            </button>
          </div>
        </div>

        {/* Onglets mobiles propres (sans chevauchement) */}
        <nav className="md:hidden grid grid-cols-3 gap-1.5 pb-2.5">
          {ADMIN_LINKS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#4A3728] text-[#FAF7F2]"
                    : "bg-[#FAF7F2] text-[#57534E] border border-[#E2D9CC]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
