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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 border-t border-[#E2D9CC] pt-8 text-sm">
          <div className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#1C1917]">Adresse</h2>
            <p className="text-[#57534E]">Médina, rue 25 angle 2</p>
            <p className="text-[#57534E]">Dakar, Sénégal</p>
          </div>
          <div className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#1C1917]">Horaires</h2>
            <p className="text-[#57534E]">Lundi – Samedi : 9h00 – 19h00</p>
          </div>
          <div className="space-y-2.5">
            <h2 className="font-editorial text-2xl text-[#1C1917]">
              Téléphone &amp; WhatsApp
            </h2>
            <p>
              <a
                href="tel:+221784407584"
                className="font-medium text-[#1C1917] hover:text-[#B85D3B]"
              >
                +221 78 440 75 84
              </a>
            </p>
            <a
              href="https://wa.me/221784407584"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E2D9CC] text-[#1C1917] px-4 py-2 text-xs font-medium shadow-xs hover:border-[#25D366] transition-colors"
            >
              <img
                src="/images/whatsapp.png"
                alt="WhatsApp"
                className="w-4 h-4 object-contain"
              />
              Écrire sur WhatsApp
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-[#1C1917]">
              Localisation
            </h2>
            <a
              href="https://www.google.com/maps/search/?api=1&query=MGHV%2B5VG+Dakar"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#B85D3B] hover:underline"
            >
              Ouvrir dans Google Maps →
            </a>
          </div>
          <div className="w-full h-80 sm:h-96 rounded-lg overflow-hidden border border-[#E2D9CC] bg-[#EFE9DF]">
            <iframe
              title="Localisation OLD Ameublement — MGHV+5VG Dakar"
              src="https://maps.google.com/maps?q=MGHV%2B5VG%20Dakar&t=&z=17&ie=UTF8&iwloc=&output=embed"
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
