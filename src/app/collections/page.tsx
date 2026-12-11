import Link from "next/link";
import { unstable_cache } from "next/cache";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const getPublishedCatalog = unstable_cache(
  async () => {
    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        where: { products: { some: { isPublished: true } } },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.product.findMany({
        where: { isPublished: true },
        include: {
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return { categories, products };
  },
  ["published-catalog"],
  { revalidate: 60, tags: ["catalog"] }
);

export default async function CollectionsPage(props: {
  searchParams: Promise<{ categorie?: string; q?: string; dispo?: string }>;
}) {
  const searchParams = await props.searchParams;
  const activeCategory = searchParams.categorie || "";
  const query = searchParams.q?.trim().toLowerCase() || "";
  const onlyAvailable = searchParams.dispo === "1";

  const { categories, products: allProducts } = await getPublishedCatalog();

  const products = allProducts.filter((p) => {
    if (activeCategory && p.category.slug !== activeCategory) return false;
    if (onlyAvailable && !p.isAvailable) return false;
    if (query) {
      const matchName = p.name.toLowerCase().includes(query);
      const matchDesc = (p.shortDescription || "").toLowerCase().includes(query);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-14">
        <div className="mb-10">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#1C1917]">
            Collections
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Salons, canapés et fauteuils fabriqués à Dakar.
          </p>
        </div>

        {/* Filtres & Recherche */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#E2D9CC]">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/collections"
              className={`rounded-full px-4 py-2 text-xs tracking-wide border transition-colors ${
                !activeCategory
                  ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                  : "bg-white border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
              }`}
            >
              Tous
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections?categorie=${cat.slug}`}
                className={`rounded-full px-4 py-2 text-xs tracking-wide border transition-colors ${
                  activeCategory === cat.slug
                    ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                    : "bg-white border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <form method="GET" className="flex items-center gap-2.5">
            {activeCategory && (
              <input type="hidden" name="categorie" value={activeCategory} />
            )}
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Rechercher un modèle..."
              className="rounded-full border border-[#E2D9CC] bg-white px-4 py-2 text-sm w-56 focus:outline-none focus:border-[#4A3728]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#4A3728] text-[#FAF7F2] px-5 py-2 text-sm hover:bg-[#1C1917] transition-colors"
            >
              Filtrer
            </button>
          </form>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#57534E]">
            Aucun modèle ne correspond à votre recherche.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            {products.map((product) => {
              const primary =
                product.images.find((i) => i.isPrimary)?.url ||
                product.images[0]?.url;
              return (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  slug={product.slug}
                  name={product.name}
                  priceFcfa={product.priceFcfa}
                  categoryName={product.category.name}
                  imageUrl={primary}
                  isAvailable={product.isAvailable}
                />
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
