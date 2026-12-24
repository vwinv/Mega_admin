# 07 — Workflows et automatisations

## 1. Principes

- Les workflows **orchestrent** plusieurs modules via événements domaine.
- Les règles métier restent dans les modules ; le bus (outbox + workers) assure la **propagation**.
- Les automatisations sont **paramétrables** (seuils, destinataires, délais) — pas hardcodées en production.

```mermaid
flowchart LR
  A[Action utilisateur / API] --> B[Module métier]
  B --> C[Événement domaine]
  C --> D[Outbox]
  D --> E[Worker]
  E --> F[Notifications]
  E --> G[Autres modules]
  E --> H[Apps connectées]
```

## 2. Catalogue des workflows transversaux

### W01 — Prospect → Client

| Étape | Module | Événement |
|-------|--------|-----------|
| Création prospect | CRM | `prospect.created` |
| Qualification / opportunités | CRM | `opportunity.stage_changed` |
| Conversion | Clients | `client.created_from_prospect` |
| Optionnel : projet / devis | Projets / Facturation | selon pipeline |

**Notifications** : commercial, responsable commercial.  
**Permissions** : `prospects:modifier`, `clients:creer`.

### W02 — Devis → Contrat / Facture

| Étape | Module | Événement |
|-------|--------|-----------|
| Brouillon devis | Facturation | `quote.created` |
| Envoi client | Facturation | `quote.sent` |
| Acceptation | Facturation | `quote.accepted` |
| Branche A : contrat | Contrats | `contract.created_from_quote` |
| Branche B : facture | Facturation | `invoice.created_from_quote` |
| Signature | Documents | `document.signed` |

**Automations** : rappel J+3 / J+7 si devis non répondu ; verrouillage devis après acceptation.

### W03 — Signature de contrat

| Étape | Module | Événement |
|-------|--------|-----------|
| Génération PDF | Documents | `document.generated` |
| Envoi signature | Documents | `signature.requested` |
| Signé | Documents | `document.signed` |
| Activation contrat | Contrats | `contract.activated` |
| Optionnel : abonnement | Abonnements | `subscription.created` |

### W04 — Facture → Paiement → Comptabilité

| Étape | Module | Événement |
|-------|--------|-----------|
| Émission | Facturation | `invoice.issued` |
| Relances | Facturation / Notif | `invoice.overdue` |
| Paiement reçu | Facturation | `payment.recorded` |
| Écritures | Finance | `ledger.entry_posted` |
| Consolidation revenu app | Hub | `revenue.synced` (si app) |

### W05 — Dépense → Validation → Écriture

| Étape | Module | Événement |
|-------|--------|-----------|
| Saisie | Finance / Achats | `expense.submitted` |
| Circuit validation | Admin / Finance | `approval.requested` / `approved` / `rejected` |
| Posting | Finance | `ledger.entry_posted` |
| Lien commande / stock | Achats | si applicable |

### W06 — Recrutement → Intégration

| Étape | Module | Événement |
|-------|--------|-----------|
| Candidature | RH | `application.received` |
| Embauche | RH | `employee.hired` |
| Création user Central | Admin | `user.provisioned` |
| Affectation rôles | Permissions | `role.assigned` |
| Onboarding checklist | RH / Documents | tâches + docs |

### W07 — Projet → Ressources → Facturation

| Étape | Module | Événement |
|-------|--------|-----------|
| Création projet | Projets | `project.created` |
| Affectation | Projets / RH | `assignment.created` |
| Avancement / jalons | Projets | `milestone.completed` |
| Facturation jalon | Facturation | `invoice.created_from_milestone` |

### W08 — Renouvellement d’abonnement

| Étape | Module | Événement |
|-------|--------|-----------|
| J-30 / J-7 | Abonnements | `subscription.renewal_due` |
| Renouvellement / échec | Abonnements | `subscription.renewed` / `failed` |
| Facture | Facturation | `invoice.issued` |
| Sync app | Hub | `subscription.synced_to_app` |
| Suspension si impayé | Hub / App | `entitlement.revoked` |

### W09 — Ticket support

| Étape | Module | Événement |
|-------|--------|-----------|
| Ouverture | Support | `ticket.opened` |
| SLA warning | Support | `ticket.sla_breached` |
| Résolution | Support | `ticket.resolved` |
| Lien client / contrat / asset | Clients / Contrats / Actifs | contexte |

### W10 — Connexion d’une application MEGA

| Étape | Module | Événement |
|-------|--------|-----------|
| Enregistrement app | Hub | `app.registered` |
| Échange credentials | Hub | `app.credentials_rotated` |
| Premier sync | Hub | `sync.completed` |
| Mapping users | Hub / Admin | `user.mapped_to_app` |

## 3. Matrice événements ↔ modules consommateurs

| Événement | Consommateurs typiques |
|-----------|------------------------|
| `quote.accepted` | Contrats, Facturation, Notifications |
| `document.signed` | Contrats, Juridique, Projets |
| `payment.recorded` | Finance, Abonnements, Dashboard |
| `employee.hired` | Admin users, Projets (capacité) |
| `subscription.failed` | Facturation, Hub apps, Support |
| `ticket.sla_breached` | Notifications, Direction |
| `sync.failed` | Hub, Notifications ops |

## 4. Automatisations (règles)

Catégories :

1. **Rappels** (devis, abonnements, SLA).
2. **Escalades** (validation non traitée, ticket critique).
3. **Synchronisations** (pull/push apps).
4. **Générations** (PDF, écritures, numérotation).
5. **Alertes KPI** (seuil CA, impayés).

Chaque règle : déclencheur, conditions, actions, canal (email / in-app / webhook).

## 5. Idempotence et fiabilité

- Clé d’idempotence sur traitements asynchrones.
- Retry avec backoff.
- Dead-letter queue + alerte ops.
- Pas d’effet métier “fire-and-forget” sans outbox.

## 6. Notifications

| Canal | Usage |
|-------|--------|
| In-app | Opérationnel quotidien |
| Email | Externes + validations |
| Webhook | Apps connectées |
| Digest | Direction (périodique) |

Préférences utilisateur + non-perturbation hors horaires (paramétrable).

## 7. Ce qui n’est pas un workflow

- CRUD simple sans effet de bord → pas d’orchestration.
- Reporting lecture seule → requêtes / vues, pas d’événements.
