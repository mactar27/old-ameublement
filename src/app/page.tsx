import Link from "next/link";
import { ArrowRight, Award, Headphones, ShieldCheck, Truck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ProductCard } from "@/components/ProductCard";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CATEGORY_SHOWCASE_IMAGES: Record<string, string> = {
  "salons-d-angle": "/images/products/modele-14/main.jpg",
  "salons-modernes": "/images/products/modele-13/main.jpg",
  "salons-classiques": "/images/products/modele-12/main.jpg",
  "fauteuils-individuels": "/images/products/modele-13/armchair.jpg",
  "modeles-personnalises": "/images/products/modele-15/main.jpg",
};

const CATEGORY_SHORT_LABELS: Record<string, string> = {
  "salons-d-angle": "Salons d'Angle",
  "salons-modernes": "Canapés & Salons",
  "fauteuils-individuels": "Fauteuils",
  "salons-classiques": "Classiques",
  "modeles-personnalises": "Sur Mesure",
};

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      where: { isPublished: true },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
  ]);

  const preferredOrder = [
    "salons-d-angle",
    "salons-modernes",
    "fauteuils-individuels",
  ];
  const prioritizedCategories = [
    ...preferredOrder
      .map((slug) => categories.find((c) => c.slug === slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    ...categories.filter((c) => !preferredOrder.includes(c.slug)),
  ].slice(0, 3);

  return (
    <>
      <Header />
      <main>
        {/* Hero carrousel éditorial */}
        <HeroCarousel />

        {/* Section Nos Collections (3 cartes) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-8">
          <div className="flex items-center gap-4 mb-6 sm:mb-8">
            <span className="h-px flex-1 bg-[#E2D9CC]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1917] text-center">
              Nos Collections
            </h2>
            <span className="h-px flex-1 bg-[#E2D9CC]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-6">
            {prioritizedCategories.map((cat) => {
              const image =
                CATEGORY_SHOWCASE_IMAGES[cat.slug] || "/images/studio-classic.jpg";
              const label = CATEGORY_SHORT_LABELS[cat.slug] || cat.name;
              return (
                <Link
                  key={cat.id}
                  href={`/collections?categorie=${cat.slug}`}
                  className="group relative flex flex-col rounded-xl overflow-hidden border border-[#E2D9CC] bg-[#EFE9DF] shadow-xs hover:shadow-md transition-all"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="bg-[#4A3728] text-[#FAF7F2] px-2.5 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-1.5">
                    <span className="text-[11px] sm:text-sm font-medium truncate">
                      {label}
                    </span>
                    <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-[#FAF7F2] text-[#4A3728] flex items-center justify-center shrink-0 group-hover:bg-[#E2C89C] transition-colors">
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section Nos Modèles Phares */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <div className="flex items-center gap-4 mb-6 sm:mb-8">
            <span className="h-px flex-1 bg-[#E2D9CC]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1917] text-center">
              Nos Modèles Phares
            </h2>
            <span className="h-px flex-1 bg-[#E2D9CC]" aria-hidden="true" />
          </div>

          {featuredProducts.length === 0 ? (
            <div className="rounded-xl border border-[#E2D9CC] bg-[#EFE9DF]/40 p-10 text-center text-sm text-[#57534E]">
              Les premiers modèles seront publiés prochainement depuis l&apos;espace
              d&apos;administration.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                {featuredProducts.map((product, idx) => {
                  const primary =
                    product.images.find((i) => i.isPrimary)?.url ||
                    product.images[0]?.url;
                  return (
                    <RevealOnScroll key={product.id} delayMs={(idx % 3) * 80}>
                      <ProductCard
                        id={product.id}
                        slug={product.slug}
                        name={product.name}
                        priceFcfa={product.priceFcfa}
                        categoryName={product.category.name}
                        imageUrl={primary}
                        isAvailable={product.isAvailable}
                      />
                    </RevealOnScroll>
                  );
                })}
              </div>

              <div className="mt-8 text-center">
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 rounded-full border border-[#4A3728] px-6 py-2.5 text-xs sm:text-sm font-medium text-[#4A3728] hover:bg-[#4A3728] hover:text-[#FAF7F2] transition-colors"
                >
                  Voir toute la collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Bannière Qualité garantie */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-8 sm:pb-12">
          <RevealOnScroll>
            <div className="rounded-2xl border border-[#E2D9CC] bg-gradient-to-r from-[#F4ECDE] via-[#EFE4D1] to-[#EAE0CD] overflow-hidden grid grid-cols-12 items-center">
              <div className="col-span-7 sm:col-span-7 p-5 sm:p-10 space-y-2.5 sm:space-y-4">
                <div className="inline-flex items-center gap-2">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#C99B4E] text-white flex items-center justify-center shrink-0">
                    <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </span>
                  <h2 className="font-editorial text-xl sm:text-3xl font-medium text-[#1C1917]">
                    Qualité garantie
                  </h2>
                </div>
                <p className="text-xs sm:text-base text-[#4A3728] leading-snug max-w-md">
                  Un savoir-faire local, une finition irréprochable. Chaque salon est
                  assemblé à la main dans notre atelier à Médina, Dakar.
                </p>
                <div className="pt-1">
                  <Link
                    href="/collections"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B98744] text-white px-4 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium shadow-xs hover:bg-[#4A3728] transition-colors"
                  >
                    Commander maintenant
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                </div>
              </div>

              <div className="col-span-5 sm:col-span-5 h-full min-h-[160px] sm:min-h-[260px] relative">
                <img
                  src="/images/quality-chair.jpg"
                  alt="Fauteuil artisanal OLD Ameublement"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#EAE0CD] to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* Barre de réassurance */}
        <section className="border-t border-[#E2D9CC] bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
            <div className="grid grid-cols-3 divide-x divide-[#E2D9CC] text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 px-2 sm:px-6">
                <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A3728] shrink-0" />
                <span className="text-[11px] sm:text-sm font-medium text-[#1C1917] leading-tight">
                  Livraison à Dakar
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 px-2 sm:px-6">
                <Headphones className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A3728] shrink-0" />
                <span className="text-[11px] sm:text-sm font-medium text-[#1C1917] leading-tight">
                  Service client réactif
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 px-2 sm:px-6">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A3728] shrink-0" />
                <span className="text-[11px] sm:text-sm font-medium text-[#1C1917] leading-tight">
                  Paiement sécurisé
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
