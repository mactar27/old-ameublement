import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  shortDescription: z.string().nullable().optional(),
  priceFcfa: z.number().int().min(1000).optional(),
  dimensions: z.string().nullable().optional(),
  colors: z.array(z.string()).optional(),
  fabrics: z.array(z.string()).optional(),
  customizable: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  categoryId: z.string().min(1).optional(),
  imageUrls: z.array(z.string().min(1)).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const { imageUrls, ...rest } = parsed.data;

  const product = await prisma.$transaction(async (tx) => {
    if (imageUrls) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (imageUrls.length > 0) {
        await tx.productImage.createMany({
          data: imageUrls.map((url, idx) => ({
            productId: id,
            url,
            sortOrder: idx,
            isPrimary: idx === 0,
          })),
        });
      }
    }

    return tx.product.update({
      where: { id },
      data: rest,
      include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
    });
  });

  return NextResponse.json({ product });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
