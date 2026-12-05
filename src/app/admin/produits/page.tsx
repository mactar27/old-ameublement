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
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <AdminNav />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-6">
        <h1 className="font-editorial text-3xl text-[#1C1917]">
          Gestion des produits &amp; photos
        </h1>
        <AdminProductsClient initialProducts={products} categories={categories} />
      </main>
    </div>
  );
}
