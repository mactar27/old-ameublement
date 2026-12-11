const DEFAULT_WHATSAPP = "221784407584";

export function WhatsAppFloat() {
  const rawNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ||
    DEFAULT_WHATSAPP;
  const href = `https://wa.me/${rawNumber}?text=${encodeURIComponent(
    "Bonjour OLD Ameublement, je souhaite des renseignements sur vos salons."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter sur WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-white border border-[#E2D9CC] px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#1C1917] shadow-lg hover:shadow-xl transition-transform hover:scale-105 active:scale-95"
    >
      <img
        src="/images/whatsapp.png"
        alt="WhatsApp"
        className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
      />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
