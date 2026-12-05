import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto w-full px-5 sm:px-8 py-16 space-y-10">
        <div>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#1C1917]">
            Contact
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Visitez notre atelier ou passez commande directement en ligne.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-[#E2D9CC] pt-8 text-sm">
          <div className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#1C1917]">Adresse</h2>
            <p className="text-[#57534E]">Médina, rue 25 angle 2</p>
            <p className="text-[#57534E]">Dakar, Sénégal</p>
          </div>
          <div className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#1C1917]">Horaires</h2>
            <p className="text-[#57534E]">Lundi – Samedi : 9h00 – 19h00</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-[#1C1917]">
              Localisation
            </h2>
            <a
              href="https://www.google.com/maps/search/?api=1&query=M%C3%A9dina+rue+25+angle+2+Dakar+S%C3%A9n%C3%A9gal"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#B85D3B] hover:underline"
            >
              Ouvrir dans Google Maps →
            </a>
          </div>
          <div className="w-full h-80 sm:h-96 rounded-lg overflow-hidden border border-[#E2D9CC] bg-[#EFE9DF]">
            <iframe
              title="Localisation OLD Ameublement — Médina, rue 25 angle 2, Dakar"
              src="https://maps.google.com/maps?q=M%C3%A9dina%2C%20rue%2025%20angle%202%2C%20Dakar%2C%20S%C3%A9n%C3%A9gal&t=&z=16&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
