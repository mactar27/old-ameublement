"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminNav() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="border-b border-[#E2D9CC] bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between text-sm">
        <div className="flex items-center gap-8">
          <Link href="/admin" className="font-editorial text-xl text-[#1C1917]">
            OLD Admin
          </Link>
          <nav className="flex items-center gap-6 text-[#57534E]">
            <Link href="/admin" className="hover:text-[#1C1917]">
              Tableau de bord
            </Link>
            <Link href="/admin/produits" className="hover:text-[#1C1917]">
              Produits &amp; Photos
            </Link>
            <Link href="/admin/commandes" className="hover:text-[#1C1917]">
              Commandes
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-5">
          <Link href="/" className="text-xs text-[#57534E] hover:text-[#1C1917]">
            Voir le site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs text-[#B85D3B] hover:underline"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </header>
  );
}
