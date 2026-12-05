# OLD Ameublement — Boutique en ligne

Application e-commerce complète pour **OLD Ameublement** (Médina, rue 25 angle 2, Dakar, Sénégal).

## Prérequis

- Node.js 20+
- PostgreSQL 15+

## Installation

1. Copier `.env.example` vers `.env` et renseigner `DATABASE_URL`, `ADMIN_SESSION_SECRET`, et (optionnellement) `WAVE_API_KEY` / `WAVE_WEBHOOK_SECRET`.
2. Installer les dépendances :
   ```bash
   npm install
   ```
3. Initialiser la base de données et les 5 catégories par défaut :
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```
5. Exécuter les tests unitaires :
   ```bash
   npm test
   ```
