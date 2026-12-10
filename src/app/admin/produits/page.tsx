import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/AdminNav";
import { AdminProductsClient } from "@/components/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <AdminNav />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-6">
        <h1 className="font-editorial text-3xl text-[#1C1917]">
          Gestion des produits &amp; médias
        </h1>
        <AdminProductsClient
          initialProducts={products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            shortDescription: p.shortDescription,
            priceFcfa: p.priceFcfa,
            dimensions: p.dimensions,
            colors: Array.isArray(p.colors) ? (p.colors as string[]) : [],
            fabrics: Array.isArray(p.fabrics) ? (p.fabrics as string[]) : [],
            customizable: p.customizable,
            isAvailable: p.isAvailable,
            isPublished: p.isPublished,
            isFeatured: p.isFeatured,
            categoryId: p.categoryId,
            category: { id: p.category.id, name: p.category.name },
            images: p.images.map((img) => ({ id: img.id, url: img.url })),
          }))}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            productCount: c._count.products,
          }))}
        />
      </main>
    </div>
  );
}
