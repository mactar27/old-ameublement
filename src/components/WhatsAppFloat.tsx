import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function WhatsAppFloat() {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  const href = rawNumber
    ? `https://wa.me/${rawNumber}?text=${encodeURIComponent(
        "Bonjour OLD Ameublement, je souhaite des renseignements sur vos salons."
      )}`
    : "/contact";

  const isExternal = Boolean(rawNumber);

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter sur WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-700 text-white px-4 py-3 text-xs sm:text-sm font-medium shadow-lg hover:bg-emerald-800 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <Link
      href="/contact"
      aria-label="Contacter OLD Ameublement"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] px-4 py-3 text-xs sm:text-sm font-medium shadow-lg hover:bg-[#1C1917] transition-transform hover:scale-105"
    >
      <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
      <span className="hidden sm:inline">Atelier &amp; Contact</span>
    </Link>
  );
}
