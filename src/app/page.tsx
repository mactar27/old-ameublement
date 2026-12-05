import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredProducts = await prisma.product.findMany({
    where: { isPublished: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  const heroImage =
    featuredProducts[0]?.images.find((i) => i.isPrimary)?.url ||
    featuredProducts[0]?.images[0]?.url ||
    null;

  return (
    <>
      <Header />
      <main>
        {/* Hero éditorial */}
        <section className="relative min-h-[78vh] flex items-end bg-[#EFE9DF]">
          {heroImage && (
            <img
              src={heroImage}
              alt="Salon OLD Ameublement"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/70 via-[#1C1917]/20 to-transparent" />
          <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-16 pt-32">
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl text-[#FAF7F2] max-w-2xl leading-[1.05]">
              L&apos;art du salon, façonné à Dakar.
            </h1>
            <div className="mt-8">
              <Link
                href="/collections"
                className="inline-block bg-[#FAF7F2] text-[#1C1917] px-7 py-3.5 text-sm tracking-wide hover:bg-[#B85D3B] hover:text-[#FAF7F2] transition-colors"
              >
                Découvrir nos collections
              </Link>
            </div>
          </div>
        </section>

        {/* Sélection de modèles */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="flex items-baseline justify-between mb-12">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#1C1917]">
              Sélection de modèles
            </h2>
            <Link
              href="/collections"
              className="text-sm text-[#4A3728] border-b border-[#4A3728] pb-0.5 hover:text-[#B85D3B] hover:border-[#B85D3B]"
            >
              Tout voir
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="border border-[#E2D9CC] bg-[#EFE9DF]/40 p-12 text-center text-sm text-[#57534E]">
              Les premiers modèles seront publiés prochainement depuis l&apos;espace
              d&apos;administration.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14">
              {featuredProducts.map((product, idx) => {
                const primary =
                  product.images.find((i) => i.isPrimary)?.url ||
                  product.images[0]?.url;
                return (
                  <RevealOnScroll key={product.id} delayMs={(idx % 2) * 120}>
                    <ProductCard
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
          )}
        </section>

        {/* Savoir-faire */}
        <section className="border-t border-[#E2D9CC] bg-[#EFE9DF]/50">
          <RevealOnScroll>
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs uppercase tracking-widest text-[#B85D3B]">
                Médina, Dakar
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#1C1917]">
                Fabrication sur mesure &amp; finitions durables.
              </h2>
              <p className="text-sm leading-relaxed text-[#57534E]">
                Chaque salon et fauteuil est assemblé dans notre atelier à Dakar
                avec des structures robustes et des tissus sélectionnés pour
                durer.
              </p>
              <Link
                href="/a-propos"
                className="inline-block text-sm text-[#4A3728] border-b border-[#4A3728] pb-0.5"
              >
                Découvrir l&apos;atelier
              </Link>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <div className="aspect-[4/5] bg-[#E2D9CC]/60 overflow-hidden">
                {featuredProducts[1]?.images[0]?.url ? (
                  <img
                    src={featuredProducts[1].images[0].url}
                    alt={featuredProducts[1].name}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="aspect-[4/5] bg-[#E2D9CC]/60 overflow-hidden mt-8">
                {featuredProducts[2]?.images[0]?.url ? (
                  <img
                    src={featuredProducts[2].images[0].url}
                    alt={featuredProducts[2].name}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
            </div>
          </div>
          </RevealOnScroll>
        </section>
      </main>
      <Footer />
    </>
  );
}
