# 08 — Principes d’architecture et roadmap

## 1. Principes directeurs

1. **API-first** — toute capacité métier exposée via API REST versionnée.
2. **Monolithe modulaire** — un déploiement, frontières de modules claires ; extraction microservice seulement si besoin mesuré.
3. **Séparation Central / Apps** — pas de base partagée obligatoire ; contrats d’intégration (SSO, API, sync).
4. **Événements pour le découplage** — outbox + files ; pas d’appels synchrones en chaîne fragile.
5. **Deny by default** — permissions explicites, audit des élévations.
6. **Données sensibles isolées** — chiffrement at-rest pour secrets ; ACL documentaire.
7. **Évolutivité progressive** — MVP métier d’abord, hub apps et finance avancée ensuite.
8. **Observabilité dès le départ** — logs structurés, métriques, traces critiques.
9. **Idempotence** — sync, webhooks, paiements.
10. **Documentation vivante** — ce dossier évolue avec les décisions ADR.

## 2. Ajustements stack (rappel)

| Élément | Décision |
|---------|----------|
| Next.js + Prisma + REST + JWT | **Retenu** (remplace Nest + Nuxt) |
| SQLite (dev) → PostgreSQL (prod) | **Retenu** |
| Redis + BullMQ | **Ajout** Phase 1+ (jobs, cache léger) |
| Object storage (S3-compatible) | **Ajout** (documents) |
| OpenID Connect / JWT SSO | **Central** pour apps MEGA |
| Microservices initiaux | **Non** |

## 3. Phases de livraison (architecture → produit)

### Phase 0 — Fondation (architecture exécutable) ✅ en cours

- Socle Next.js App Router + conventions modules.
- Auth JWT (cookie), users, rôles, permissions.
- Prisma schéma cœur (Organisation, User, Role, Audit).
- Shell admin (navigation, garde auth via `proxy.ts`).
- Seed admin + healthcheck.

**Livrable** : plateforme vide mais sécurisée et déployable.

### Phase 1 — Cœur commercial

- Clients / prospects / contacts.
- Devis → factures → paiements (basique).
- Documents (upload + génération PDF simple).
- Notifications in-app + email.

### Phase 2 — Contrats & projets

- Contrats + signature (connecteur e-sign).
- Projets / tâches / affectations.
- Lien devis ↔ contrat ↔ projet ↔ facture.

### Phase 3 — Finance & RH

- Plan comptable, écritures, validation dépenses.
- Collaborateurs, recrutement léger.
- Abonnements / charges récurrentes.

### Phase 4 — Hub solutions MEGA

- Registre applications.
- SSO + entitlements.
- Sync métriques / revenus.
- Journalisation opérations apps.

### Phase 5 — Opérations étendues

- Achats / fournisseurs / stocks légers.
- Actifs IT.
- Support / SLA.
- Juridique / admin.

### Phase 6 — Maturité

- Automatisations avancées.
- BI / exports consolidés.
- Évaluation éventuelle d’extraction de bounded contexts (si charge réelle).

## 4. Critères de passage de phase

- Permissions et audit couvrent le périmètre.
- Pas de dette bloquante sur le modèle de données cœur.
- Sync / jobs observés (dashboards erreurs).
- Docs d’architecture mises à jour (ADR si décision majeure).

## 5. Risques et mitigations

| Risque | Mitigation |
|--------|------------|
| Périmètre trop large | Phasage strict ; modules stubs |
| Couplage apps ↔ Central | Contrats API versionnés ; pas de DB partagée |
| Complexité permissions | RBAC + ABAC limité ; catalogue de rôles |
| Charge sync | Files, idempotence, quotas |
| Documents / conformité | Storage dédié, rétention, audit |

## 6. Décisions à figer avant le code (checklist)

- [ ] Numérotation devis / factures / contrats
- [ ] Devise et fiscalité (HT/TTC, TVA)
- [ ] Fournisseur e-signature
- [ ] Fournisseur email / SMS
- [ ] Stratégie multi-entreprise (si holding) ou mono-tenant MEGA
- [ ] Politique de rétention audit et documents
- [ ] SLA support internes vs clients externes

## 7. Hors périmètre de cette phase

- Implémentation des modules métier.
- UI finales.
- Migrations SQL complètes.
- Développement des back-offices DropOne / En Vrai Boutik.

Ce dossier constitue le **contrat d’architecture** pour démarrer le développement.
