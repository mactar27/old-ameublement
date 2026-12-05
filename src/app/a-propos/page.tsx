import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function AProposPage() {
  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto w-full px-5 sm:px-8 py-16 space-y-8">
        <p className="text-xs uppercase tracking-widest text-[#B85D3B]">
          OLD Ameublement
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#1C1917]">
          Un atelier d&apos;ameublement au cœur de la Médina.
        </h1>
        <div className="space-y-5 text-base leading-relaxed text-[#57534E]">
          <p>
            Installé à Dakar (Médina, rue 25 angle 2), OLD Ameublement conçoit et
            fabrique des salons, canapés et fauteuils pensés pour le confort
            quotidien et la durabilité.
          </p>
          <p>
            Nous accompagnons les particuliers comme les professionnels dans le
            choix des dimensions, des teintes et des revêtements, avec un suivi
            rigoureux de la fabrication jusqu&apos;à la livraison.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
