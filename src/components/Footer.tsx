import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E2D9CC] bg-[#EFE9DF]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-[#57534E]">
        <div>
          <p className="font-editorial text-xl text-[#1C1917] mb-2">
            OLD Ameublement
          </p>
          <p>Fabrication artisanale de salons, canapés et fauteuils.</p>
        </div>

        <div>
          <p className="font-medium text-[#1C1917] mb-2">Atelier & Showroom</p>
          <p>Médina, rue 25 angle 2</p>
          <p>Dakar, Sénégal</p>
        </div>

        <div className="md:text-right space-y-2">
          <div className="flex md:justify-end gap-5">
            <Link href="/collections" className="hover:text-[#1C1917]">
              Collections
            </Link>
            <Link href="/contact" className="hover:text-[#1C1917]">
              Contact
            </Link>
            <Link href="/admin" className="hover:text-[#1C1917]">
              Administration
            </Link>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} OLD Ameublement.</p>
        </div>
      </div>
      <div className="border-t border-[#E2D9CC]/70 py-3 text-center text-xs text-[#57534E]">
        Réalisé par{" "}
        <a
          href="https://wockytech.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#1C1917] hover:text-[#B85D3B] underline underline-offset-2"
        >
          WockyTech
        </a>
      </div>
    </footer>
  );
}
