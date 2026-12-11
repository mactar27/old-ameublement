"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    image: "/images/products/modele-15/main.jpg",
    alt: "Salon complet cuir noir — OLD Ameublement Dakar",
    label: "Salon Cuir & Confort",
  },
  {
    image: "/images/products/modele-14/main.jpg",
    alt: "Salon velours côtelé terracotta et crème — OLD Ameublement Dakar",
    label: "Velours Côtelé Sur Mesure",
  },
  {
    image: "/images/products/modele-13/main.jpg",
    alt: "Salon courbe beige et fauteuils terracotta — OLD Ameublement Dakar",
    label: "Design Contemporain",
  },
  {
    image: "/images/products/modele-12/main.jpg",
    alt: "Salon velours terracotta à anneaux dorés — OLD Ameublement Dakar",
    label: "Finitions Haut de Gamme",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () =>
    setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      className="border-b border-[#E2D9CC] bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Colonne texte éditoriale (nette, sans voile sombre) */}
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-4 sm:space-y-5 text-center lg:text-left">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#B85D3B] font-medium">
              {SLIDES[active].label}
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-medium text-[#1C1917] leading-[1.06]">
              L&apos;art du salon,
              <br />
              façonné à Dakar.
            </h1>
            <p className="text-xs sm:text-sm tracking-wide text-[#57534E]">
              Élégance &bull; Confort &bull; Durabilité
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] px-6 py-3 text-xs sm:text-sm font-medium shadow-sm hover:bg-[#B85D3B] transition-colors"
              >
                Découvrir nos collections
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Points de navigation */}
            <div className="pt-2 flex items-center justify-center lg:justify-start gap-2">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.image}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Afficher la diapositive ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === active
                      ? "w-7 bg-[#B85D3B]"
                      : "w-2 bg-[#D5C9B8] hover:bg-[#4A3728]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Colonne image : format 3:2 natif, nette et entière sans recadrage */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative aspect-[3/2] w-full rounded-2xl border border-[#E2D9CC] bg-[#EFE9DF] overflow-hidden shadow-sm">
              {SLIDES.map((slide, idx) => (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={idx === 0 ? "high" : "low"}
                  className={`absolute inset-0 h-full w-full object-contain bg-[#F4ECE1] transition-opacity duration-500 ${
                    idx === active ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                />
              ))}

              <button
                type="button"
                onClick={prevSlide}
                aria-label="Image précédente"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs text-[#1C1917] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Image suivante"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs text-[#1C1917] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
