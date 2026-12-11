import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/cache";

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  shortDescription: z.string().optional(),
  priceFcfa: z.number().int().min(1000),
  dimensions: z.string().optional(),
  colors: z.array(z.string()).default([]),
  fabrics: z.array(z.string()).default([]),
  customizable: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  categoryId: z.string().min(1),
  imageUrls: z.array(z.string().min(1)).default([]),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const { imageUrls, ...rest } = parsed.data;
    const product = await prisma.product.create({
      data: {
        ...rest,
        images: {
          create: imageUrls.map((url, index) => ({
            url,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
      },
      include: { category: true, images: true },
    });

    revalidateCatalog(product.slug);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products] Erreur:", err);
    return NextResponse.json({ error: "Erreur création produit." }, { status: 500 });
  }
}
