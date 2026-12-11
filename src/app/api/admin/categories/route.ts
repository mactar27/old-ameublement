import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/cache";

const categorySchema = z.object({
  name: z.string().min(2, "Le nom de la catégorie est requis."),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
  sortOrder: z.number().int().default(0),
});

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const name = parsed.data.name.trim();
    const slug = parsed.data.slug?.trim() || toSlug(name);

    if (slug.length < 2) {
      return NextResponse.json(
        { error: "Nom de catégorie invalide." },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findFirst({
      where: { OR: [{ name }, { slug }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Cette catégorie existe déjà." },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: parsed.data.description?.trim() || undefined,
        sortOrder: parsed.data.sortOrder,
      },
    });

    revalidateCatalog();
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/categories] Erreur:", err);
    return NextResponse.json(
      { error: "Erreur lors de la création de la catégorie." },
      { status: 500 }
    );
  }
}
