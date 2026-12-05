import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@old-ameublement.sn";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "ChangezMoi2026!";

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Administrateur OLD Ameublement",
      passwordHash: hashPassword(adminPassword),
    },
  });

  const categories = [
    { name: "Salons modernes", slug: "salons-modernes", sortOrder: 1 },
    { name: "Salons classiques", slug: "salons-classiques", sortOrder: 2 },
    { name: "Fauteuils individuels", slug: "fauteuils-individuels", sortOrder: 3 },
    { name: "Salons d'angle", slug: "salons-d-angle", sortOrder: 4 },
    { name: "Modèles personnalisés", slug: "modeles-personnalises", sortOrder: 5 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
  }

  console.log("Base de données initialisée : administrateur et 5 catégories créés.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
