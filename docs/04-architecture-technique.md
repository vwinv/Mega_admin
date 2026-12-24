# 04 — Architecture technique

## Décision stack (ADR)

**Retenu :** monolithe **Next.js 16** (App Router + Server Actions + Route Handlers) + **Prisma** + **SQLite (dev) / PostgreSQL (prod)**.

La proposition NestJS + Nuxt est écartée pour le MVP (un seul runtime, livraison plus rapide), sans abandonner l’API-first ni la modularité.

## 1. Évaluation de la stack

| Élément | Proposition initiale | Décision |
|---------|----------------------|----------|
| Backend NestJS | Oui | **Remplacé** par Route Handlers / Server Actions |
| Frontend Nuxt.js | Oui | **Remplacé** par App Router |
| PostgreSQL | Oui | **Cible prod** ; SQLite en Phase 0 locale |
| Prisma | Oui | **Retenu** |
| REST | Oui | **Retenu** (+ Server Actions pour l’UI) |
| JWT + SSO | Oui | **Retenu** |
| Architecture | Modulaire API-first | **Monolithe Next.js modulaire** |

### Ajustements

1. Domaines métier sous `src/` (pas de microservices jour 1).
2. BullMQ + Redis pour jobs (Phase 1+).
3. Object storage pour documents.
4. OpenAPI pour apps connectées.
5. Healthcheck `/api/health` + logs structurés.
6. Logique métier **serveur uniquement**.

## 2. Vue d’ensemble

```mermaid
flowchart LR
  subgraph Clients
    UI[Next.js Admin UI]
    APPS[Apps MEGA]
  end
  subgraph Platform["MEGA Central"]
    APP[Next.js App Router]
    API[Route Handlers REST]
    WORK[Workers BullMQ]
    DB[(SQLite / PostgreSQL)]
    REDIS[(Redis)]
    OBJ[(Object Storage)]
  end
  UI --> APP
  APPS -->|OAuth / API / Webhooks| API
  APP --> DB
  API --> DB
  APP --> REDIS
  APP --> OBJ
  WORK --> DB
```

## 3. Organisation serveur

```text
src/
  app/                 # routes UI + api/
  components/
  lib/                 # prisma, session, permissions, audit
  modules/             # (à densifier) identity, crm, billing…
  generated/prisma/    # client généré
prisma/                # schema + migrations + seed
proxy.ts               # garde auth (ex-middleware)
```

### Règles

- Accès cross-domaine via facades / événements, pas de couplage repositories.
- Un schéma Prisma Central ; PostgreSQL en production.

## 4. Organisation UI

```text
src/app/(auth)/login
src/app/(admin)/…      # shell + modules
src/components/admin/
src/components/auth/
```

- `proxy.ts` protège les routes hors login / health.
- Client Components limités (formulaires, nav active).

## 5. Base de données & migrations

- Phase 0 : SQLite (`file:./dev.db`).
- Prod : PostgreSQL + Prisma Migrate.
- Soft-delete ciblé + audit.

## 6. Fichiers et documents

Object storage + métadonnées DB (Phase 2).

## 7. Permissions

- Cookie JWT + RBAC en DB.
- `requirePermission(code)` côté pages serveur.
- Scopes OAuth pour apps (Phase 4).

## 8–10. Événements, notifications, jobs

Outbox + BullMQ/Redis en Phase 1+ (emails, sync, PDF, relances).

## 11. Journalisation & audit

Table `AuditLog` (déjà en place) + logs app structurés.

## 12. Sécurité

HTTPS, secrets env, rate limiting auth, Zod, moindre privilège, 2FA ultérieure.

## 13–14. Sauvegardes & monitoring

Backups DB, `/api/health`, métriques jobs/sync.

## 15. Intégrations externes

Email, paiement, OAuth Google, S3, exports comptables.

## 16. Déploiement

Conteneur Next.js (+ worker séparé plus tard). CI : lint, migrate, build.

## 17. Évolution

```text
Phase A : Monolithe Next.js + Prisma (+ Redis jobs)
Phase B : Workers dédiés / scale horizontal
Phase C : Extraction bounded context seulement si nécessaire
```
