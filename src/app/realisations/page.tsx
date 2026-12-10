import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { isVideoUrl } from "@/lib/media";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function RealisationsPage() {
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-14">
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#1C1917] mb-3">
          Nos réalisations
        </h1>
        <p className="text-sm text-[#57534E] mb-12 max-w-xl">
          Aperçu de nos salons et fauteuils livrés à Dakar et partout au Sénégal.
        </p>

        {products.length === 0 ? (
          <p className="text-sm text-[#57534E]">
            Les photographies de nos réalisations seront ajoutées prochainement.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <Link key={p.id} href={`/produits/${p.slug}`} className="group block">
                <div className="aspect-[4/3] rounded-xl border border-[#E2D9CC] bg-[#EFE9DF] overflow-hidden">
                  {p.images[0]?.url ? (
                    isVideoUrl(p.images[0].url) ? (
                      <video
                        src={p.images[0].url}
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={p.images[0].url}
                        alt={p.name}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    )
                  ) : null}
                </div>
                <p className="mt-3 font-editorial text-xl text-[#1C1917]">
                  {p.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
