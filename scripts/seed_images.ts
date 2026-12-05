import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

async function main() {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const files = fs
    .readdirSync(uploadsDir)
    .filter((f) => f.toLowerCase().endsWith(".png"))
    .sort();

  if (files.length === 0) {
    console.log("Aucune image PNG trouvée dans public/uploads/");
    return;
  }

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  if (categories.length === 0) {
    console.error("Aucune catégorie trouvée. Exécutez d'abord npm run db:seed.");
    process.exit(1);
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const slug = `modele-${i + 1}`;
    const name = `Modèle Dakar ${i + 1}`;
    const category = categories[i % categories.length];
    const imageUrl = `/uploads/${file}`;

    const existing = await prisma.product.findUnique({
      where: { slug },
      include: { images: true },
    });

    if (existing) {
      if (existing.images.length === 0) {
        await prisma.productImage.create({
          data: {
            productId: existing.id,
            url: imageUrl,
            altText: name,
            sortOrder: 0,
            isPrimary: true,
          },
        });
      }
      continue;
    }

    await prisma.product.create({
      data: {
        name,
        slug,
        shortDescription:
          "Salon fabriqué sur mesure dans notre atelier à Médina, Dakar.",
        priceFcfa: 450000 + (i % 5) * 50000,
        dimensions: "Sur mesure",
        colors: ["Beige", "Marron", "Gris anthracite"],
        fabrics: ["Tissu bouclé", "Velours", "Lin"],
        customizable: true,
        isAvailable: true,
        isPublished: true,
        isFeatured: true,
        categoryId: category.id,
        images: {
          create: {
            url: imageUrl,
            altText: name,
            sortOrder: 0,
            isPrimary: true,
          },
        },
      },
    });
    console.log(`Produit créé : ${name} (${imageUrl})`);
  }

  console.log(`${files.length} images associées aux produits.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
