import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductOrderForm } from "@/components/ProductOrderForm";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/pricing";
import { isVideoUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) {
    return { title: "Modèle introuvable" };
  }

  const firstImage = product.images.find((img) => !isVideoUrl(img.url))?.url;
  const title = `${product.name} — ${formatFcfa(product.priceFcfa)}`;
  const description =
    product.shortDescription ||
    `${product.category.name} fabriqué sur mesure à Dakar par OLD Ameublement. Acompte 50 % à la commande.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(firstImage ? { images: [{ url: firstImage, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const product = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) {
    notFound();
  }

  const firstImage = product.images.find((img) => !isVideoUrl(img.url))?.url;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.shortDescription ||
      `${product.category.name} fabriqué sur mesure à Dakar par OLD Ameublement.`,
    ...(firstImage ? { image: [firstImage] } : {}),
    brand: { "@type": "Brand", name: "OLD Ameublement" },
    offers: {
      "@type": "Offer",
      priceCurrency: "XOF",
      price: product.priceFcfa,
      availability: product.isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/MadeToOrder",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Header />
      <main className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Galerie photographique interactive */}
          <div className="lg:col-span-7">
            <ProductGallery
              productName={product.name}
              media={product.images.map((img) => ({
                id: img.id,
                url: img.url,
                altText: img.altText,
              }))}
            />
          </div>

          {/* Informations & Commande */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B85D3B]">
                {product.category.name}
              </p>
              <h1 className="font-editorial text-4xl text-[#1C1917] mt-1">
                {product.name}
              </h1>
              <p className="mt-3 text-2xl font-medium text-[#4A3728]">
                {formatFcfa(product.priceFcfa)}
              </p>
            </div>

            {product.shortDescription && (
              <p className="text-sm leading-relaxed text-[#57534E]">
                {product.shortDescription}
              </p>
            )}

            {product.dimensions && (
              <div className="text-sm">
                <span className="text-[#57534E]">Dimensions : </span>
                <span className="text-[#1C1917] font-medium">
                  {product.dimensions}
                </span>
              </div>
            )}

            <ProductOrderForm
              productId={product.id}
              productSlug={product.slug}
              productName={product.name}
              priceFcfa={product.priceFcfa}
              imageUrl={
                product.images.find((i) => i.isPrimary)?.url ||
                product.images[0]?.url
              }
              colors={Array.isArray(product.colors) ? (product.colors as string[]) : []}
              fabrics={Array.isArray(product.fabrics) ? (product.fabrics as string[]) : []}
              customizable={product.customizable}
              isAvailable={product.isAvailable}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
