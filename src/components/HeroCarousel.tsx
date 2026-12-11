"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface HeroSlide {
  image: string;
  alt: string;
  isPoster?: boolean;
}

const SLIDES: HeroSlide[] = [
  {
    image: "/images/hero-dakar-15.jpg",
    alt: "Modèle Dakar 15 — OLD Ameublement, fabrication sur mesure à Dakar",
    isPoster: true,
  },
  {
    image: "/images/products/modele-14/main.jpg",
    alt: "Salon velours côtelé terracotta et crème — OLD Ameublement Dakar",
  },
  {
    image: "/images/products/modele-13/main.jpg",
    alt: "Salon courbe beige et fauteuils terracotta — OLD Ameublement Dakar",
  },
  {
    image: "/images/products/modele-12/main.jpg",
    alt: "Salon velours terracotta à anneaux dorés — OLD Ameublement Dakar",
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

  const currentSlide = SLIDES[active];

  return (
    <section
      className="relative w-full aspect-[3/2] sm:aspect-auto sm:h-[460px] md:h-[540px] lg:h-[calc(100vh-74px)] lg:max-h-[760px] flex items-end sm:items-center overflow-hidden bg-[#F4E6D6]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === active ? "opacity-100" : "opacity-0 pointer-events-none"
          } ${slide.isPoster ? "bg-[#F4E6D6]" : "bg-[#2C2119]"}`}
        >
          <img
            src={slide.image}
            alt={slide.alt}
            className={`h-full w-full object-cover ${
              slide.isPoster ? "object-top" : "object-[center_58%]"
            }`}
          />
        </div>
      ))}

      {currentSlide.isPoster ? (
        <>
          <h1 className="sr-only">
            OLD Ameublement — L&apos;art du salon, façonné à Dakar.
          </h1>
          {/* Léger dégradé uniquement en bas pour le bouton et les points */}
          <div
            className="absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-[#1C1917]/55 via-[#1C1917]/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8 pb-7 sm:pb-10 sm:self-end flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#E2C89C] text-[#1C1917] px-3.5 sm:px-6 py-1.5 sm:py-3 text-[11px] sm:text-sm font-medium shadow-md hover:bg-[#FAF7F2] transition-colors"
            >
              Découvrir nos collections
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/80 via-[#1C1917]/45 to-[#1C1917]/15 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/55 via-transparent to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-6 sm:py-12">
            <div className="max-w-xl space-y-2.5 sm:space-y-4">
              <h1 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-medium text-[#FAF7F2] leading-[1.06] drop-shadow-sm">
                L&apos;art du salon,
                <br />
                façonné à Dakar.
              </h1>
              <p className="text-[11px] sm:text-sm tracking-wide text-[#FAF7F2]/90">
                Élégance &bull; Confort &bull; Durabilité
              </p>
              <div className="pt-0.5 sm:pt-1">
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2C89C] text-[#1C1917] px-4 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium shadow-md hover:bg-[#FAF7F2] transition-colors"
                >
                  Découvrir nos collections
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Indicateurs carrousel */}
      <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => setActive(idx)}
            aria-label={`Afficher la diapositive ${idx + 1}`}
            className={`h-2 sm:h-2.5 rounded-full transition-all ${
              idx === active
                ? "w-6 bg-[#E2C89C]"
                : "w-2 sm:w-2.5 bg-[#FAF7F2]/70 hover:bg-[#FAF7F2]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
