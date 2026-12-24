# MEGA Central — CRM / ERP

Système d’information central de MEGA. Phase actuelle : **socle Phase 0** (Next.js + Prisma + auth + shell admin).

## Stack

| Couche | Choix |
|--------|--------|
| Framework | **Next.js 16** (App Router, API routes, Server Actions) |
| UI | React 19 + Tailwind CSS 4 |
| Base de données | SQLite (local) → PostgreSQL (cible prod) |
| ORM | Prisma |
| Auth | JWT (cookie httpOnly) + RBAC |

> L’architecture initiale envisageait NestJS + Nuxt. Décision produit : **monolithe Next.js full-stack** pour accélérer le MVP tout en gardant l’API-first et la modularité (voir `docs/`).

## Démarrage

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

Compte seed :

- Email : `admin@mega.local`
- Mot de passe : `Admin123!`

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build production |
| `npm run db:migrate` | Migrations Prisma |
| `npm run db:seed` | Seed org / rôles / admin |
| `npm run db:studio` | Prisma Studio |

## Documentation architecture

Voir [docs/00-index.md](docs/00-index.md).

## Structure (extrait)

```text
src/
  app/           # Routes UI + API
  components/    # UI admin / auth
  lib/           # Prisma, session, permissions
  generated/     # Client Prisma (généré)
prisma/          # Schéma + seed
docs/            # Architecture
```
