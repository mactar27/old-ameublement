import Link from "next/link";
import { OldLogo } from "./OldLogo";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function Footer() {
  return (
    <>
      <WhatsAppFloat />
      <footer className="mt-auto bg-[#4A3728] text-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-[#FAF7F2]/80">
        <div className="space-y-3">
          <OldLogo variant="light" showTagline={false} />
          <p className="text-xs leading-relaxed text-[#FAF7F2]/75 max-w-xs">
            Fabrication artisanale et vente de salons, canapés et fauteuils sur
            mesure à Dakar.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-medium text-[#FAF7F2] mb-2">Atelier &amp; Showroom</p>
          <p>Médina, rue 25 angle 2</p>
          <p>Dakar, Sénégal</p>
          <p className="pt-1">
            <a
              href="tel:+221784407584"
              className="text-[#FAF7F2] hover:text-[#E2C89C] underline underline-offset-2"
            >
              +221 78 440 75 84
            </a>
          </p>
          <p className="text-xs text-[#FAF7F2]/70 pt-0.5">
            Lun – Sam : 9h00 – 19h00
          </p>
        </div>

        <div className="md:text-right space-y-2">
          <p className="font-medium text-[#FAF7F2] mb-2">Navigation</p>
          <div className="flex flex-wrap md:justify-end gap-x-5 gap-y-2 text-xs sm:text-sm">
            <Link href="/collections" className="hover:text-[#E2C89C] transition-colors">
              Collections
            </Link>
            <Link href="/realisations" className="hover:text-[#E2C89C] transition-colors">
              Réalisations
            </Link>
            <Link href="/a-propos" className="hover:text-[#E2C89C] transition-colors">
              À propos
            </Link>
            <Link href="/contact" className="hover:text-[#E2C89C] transition-colors">
              Contact
            </Link>
            <Link href="/admin" className="hover:text-[#E2C89C] transition-colors">
              Administration
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-[#3B2A1E] border-t border-[#FAF7F2]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#FAF7F2]/80">
          <p>© {new Date().getFullYear()} OLD Ameublement. Tous droits réservés.</p>
          <p>
            Réalisé par{" "}
            <a
              href="https://wockytech.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#FAF7F2] hover:text-[#E2C89C] underline underline-offset-2"
            >
              WockyTech
            </a>
          </p>
        </div>
      </div>
    </footer>
    </>
  );
}
