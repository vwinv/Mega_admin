# 03 — Centralisation des solutions MEGA

## 1. Intention

MEGA développe des solutions indépendantes (DropOne, En Vrai Boutik, futures apps). Chacune peut conserver :

- son **back-office** ;
- sa **logique métier** ;
- sa **base de données**.

MEGA Central fournit :

- l’**identité** (SSO) ;
- la **gouvernance** (qui a accès à quoi) ;
- la **consolidation** (stats, revenus, abonnements) ;
- un **catalogue d’intégrations** standard.

## 2. Principes d’intégration

1. **Pas de base unique obligatoire** — chaque app reste propriétaire de ses données opérationnelles.
2. **Contrats d’API stables** — Central parle à l’app via REST + webhooks.
3. **Identité centrale** — l’utilisateur se connecte via Central (ou IdP) puis obtient des tokens pour les apps.
4. **Sync ciblée** — seules les données nécessaires à la consolidation sont répliquées (agrégats, pas le métier complet).
5. **Ajout plug-and-play** — enregistrer une app = fiche + credentials + endpoints + scopes.

## 3. Frontière des données

| Appartient à MEGA Central | Appartient à l’application connectée |
|---------------------------|--------------------------------------|
| Utilisateurs entreprise MEGA | Comptes finaux de l’app (clients de DropOne, etc.) |
| Rôles / permissions Central | Rôles internes de l’app (si distincts) |
| Fiche `ApplicationMega` | Catalogue produits / features de l’app |
| Mapping user Central ↔ user App | Données métier opérationnelles |
| Agrégats : MRR, CA, nb users actifs | Détail transactions internes |
| Abonnements **vendus par MEGA** (B2B) | Abonnements **vendus dans le produit** (B2C/B2B app) |
| Tickets escaladés / vus depuis Central | File support native de l’app (optionnelle) |
| Audit des actions d’admin Central | Logs applicatifs de l’app |

```mermaid
flowchart TB
  subgraph CentralDB["PostgreSQL — MEGA Central"]
    U[Users / Roles]
    APP[ApplicationsMega]
    MAP[Mappings]
    AGG[Agrégats & Métriques]
    BILL[Facturation entreprise]
  end
  subgraph AppDB["PostgreSQL — App connectée"]
    AU[App Users]
    AD[Données métier]
    AB[Billing produit]
  end
  U -.->|SSO / JWT| AU
  APP --> MAP
  MAP --> AU
  AD -->|sync agrégats| AGG
  AB -->|sync revenus| AGG
  BILL -.->|lien commercial| APP
```

## 4. Authentification centralisée (SSO)

### Flux cible (haut niveau)

1. L’utilisateur ouvre une app MEGA.
2. Redirection vers **MEGA Central Auth** (authorize).
3. Authentification (mot de passe / Google Workspace / futur IdP).
4. Consentement / scopes applicatifs.
5. Émission d’un **code** puis d’un **access token** (JWT) + refresh.
6. L’app valide le JWT (JWKS) et crée/associe la session locale.

### Modèle de tokens

| Token | Usage |
|-------|-------|
| Access JWT | Court (ex. 15–60 min), claims : `sub`, `email`, `roles_central`, `app_id`, `scopes` |
| Refresh | Stocké côté app / httpOnly, rotation |
| API service | Credentials machine-to-machine (Central ↔ App sync) |

### Comptes techniques

Chaque application possède un **client OAuth** (`client_id` / `client_secret`) pour :

- sync serveur à serveur ;
- push de webhooks signés ;
- lecture d’agrégats autorisés.

## 5. Couche API d’intégration

### API exposée par Central (vers les apps)

Exemples d’endpoints conceptuels :

- `GET /integrations/v1/me` — profil utilisateur SSO
- `GET /integrations/v1/organizations/{id}` — fiche client MEGA si partagée
- `POST /integrations/v1/events` — réception d’événements app (alternative webhooks entrants)
- `GET /integrations/v1/entitlements` — droits de l’utilisateur sur l’app

### API attendue côté Application (contrat connecteur)

Chaque app implémente un **Connecteur** minimal :

| Capacité | Description |
|----------|-------------|
| Health | `GET /health` |
| Metrics | `GET /metrics/summary` (MRR, users actifs, churn…) |
| Users directory (optionnel) | liste / sync des comptes admin app |
| Webhooks out | `invoice.paid`, `subscription.canceled`, etc. |
| Admin deep-link | URL vers écran back-office |

### Versioning

`/integrations/v1` — évolutions non breaking ; v2 seulement si rupture.

## 6. Synchronisation

| Mode | Quand l’utiliser |
|------|------------------|
| **Webhook push** | Événements temps réel (paiement, churn) |
| **Pull périodique** | Agrégats quotidiens / horaires |
| **On-demand** | Rafraîchir une fiche depuis Central |

### Jobs

`SyncJob` : statut, dernière exécution, erreurs, curseur, retry.

Idempotence obligatoire (clé d’événement).

## 7. Permissions multi-applications

Un utilisateur Central peut avoir :

- des **rôles Central** (Finance, RH…) ;
- des **entitlements par application** (`app:dropone:admin`, `app:evb:support`).

L’app reste libre d’appliquer ses propres règles locales **après** vérification du token.

## 8. Consolidation business

Central agrège (snapshots) :

- revenus par produit / période ;
- nombre d’utilisateurs actifs ;
- abonnements actifs / churn ;
- incidents majeurs / uptime (si fourni).

Ces agrégats alimentent le **Dashboard direction** et la **facturation B2B MEGA** (si MEGA facture un client entreprise pour l’usage d’une solution).

## 9. Journalisation

| Journal | Contenu |
|---------|---------|
| Audit Central | Admin app, mapping users, sync manuelles |
| Traçabilité sync | Payloads résumés, codes HTTP, retries |
| Sécurité | Échecs auth, rotations secrets |

Ne pas stocker de secrets en clair dans les logs.

## 10. Onboarding d’une nouvelle solution

1. Créer `ApplicationMega` (nom, slug, owners).
2. Générer client OAuth + secret.
3. Déclarer endpoints connecteur.
4. Configurer scopes & webhooks.
5. Tester health + metrics.
6. Mapper les premiers admins.
7. Activer en production.

**Aucun changement structurel du cœur** : uniquement configuration + éventuellement un adaptateur si l’app ne respecte pas encore le contrat standard.

## 11. Exemples concrets

### DropOne
- Back-office DropOne autonome.
- SSO via Central pour les opérateurs MEGA.
- Push des métriques abonnements → Central.
- Revenus consolidés au dashboard.

### En Vrai Boutik
- Même schéma.
- Possibilité de lier une `Organisation` Central (client MEGA) à un compte marchand EVB via mapping externe.

## 12. Anti-patterns à éviter

- Dupliquer toute la base DropOne dans Central.
- Partager le même schéma Prisma entre apps.
- Couplage UI (iframe opaque sans contrat API).
- Permissions uniquement côté app sans contrôle Central pour les opérateurs MEGA.
