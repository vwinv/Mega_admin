# 05 — Modèle de données (conception globale)

> Conception conceptuelle — **pas** de migrations SQL ni schéma Prisma figé à ce stade.

## 1. Domaines de données

```mermaid
flowchart TB
  subgraph Identite
    User
    Role
    Permission
  end
  subgraph Referentiel
    Organisation
    Contact
    Partenaire
  end
  subgraph Commercial
    Prospect
    Opportunity
    Devis
    Facture
    Paiement
  end
  subgraph Contractuel
    Contrat
    Abonnement
  end
  subgraph Ops
    Projet
    Tache
    Ticket
  end
  subgraph Finance
    Compte
    Ecriture
    ChargeRecurrente
  end
  subgraph RH
    Collaborateur
    Candidature
  end
  subgraph Docs
    Document
    EnvelopeSignature
  end
  subgraph Solutions
    ApplicationMega
    MappingUtilisateurApp
    MetriqueProduit
  end
  Organisation --- Commercial
  Organisation --- Contractuel
  Commercial --- Finance
  Contractuel --- Docs
  Solutions --- Abonnement
```

## 2. Entités principales (catalogue)

### Identité & admin
`User`, `Role`, `Permission`, `RolePermission`, `UserRole`, `Departement`, `ParametreEntreprise`, `AuditLog`, `Session`

### Référentiel parties prenantes
`Organisation` (client / partenaire / prospect converti), `Contact`, `Partenaire`, `Segment`

### CRM
`Prospect`, `Opportunity`, `ActiviteCommerciale`, `SourceLead`

### Commercial monétaire
`Devis`, `LigneDevis`, `Facture`, `LigneFacture`, `Paiement`, `Avoir`, `SequenceNumerotation`

### Contrats & récurrence
`Contrat`, `Avenant`, `Sla`, `PlanAbonnement`, `Abonnement`, `ChargeRecurrente`, `EcheanceRecurrente`

### Finance
`Compte`, `Ecriture`, `Journal`, `BudgetLigne`, `TvaPeriode`, `Rapprochement`

### RH
`Collaborateur`, `Poste`, `Equipe`, `OffreEmploi`, `Candidature`, `Entretien`, `Absence`

### Projets
`Projet`, `Tache`, `Jalon`, `Affectation`, `TempsPasse`

### Documents & signature
`Document`, `VersionDocument`, `EnvelopeSignature`, `DestinataireSignature`, `ChampSignature`, `PreuveSignature`

### Achats & stocks
`Fournisseur`, `DemandeAchat`, `CommandeAchat`, `Reception`, `ArticleStock`, `FactureFournisseur`

### Actifs
`Equipement`, `LicenceLogicielle`, `AffectationEquipement`

### Support
`Ticket`, `MessageTicket`, `SlaPolicy`

### Solutions MEGA
`ApplicationMega`, `EnvironnementApp`, `Connecteur`, `CredentialSecurise`, `MappingUtilisateurApp`, `SyncJob`, `WebhookEndpoint`, `MetriqueProduit`

### Notifications
`Notification`, `AutomationRule`, `JobRun`

## 3. Diagramme ER simplifié (cœur)

```mermaid
erDiagram
  User ||--o{ UserRole : has
  Role ||--o{ UserRole : grants
  Role ||--o{ RolePermission : includes
  Permission ||--o{ RolePermission : defined_by

  Organisation ||--o{ Contact : has
  Organisation ||--o{ Contrat : signs
  Organisation ||--o{ Facture : billed
  Organisation ||--o{ Projet : owns
  Organisation ||--o{ Ticket : opens
  Organisation ||--o{ Abonnement : subscribes

  Opportunity ||--o| Devis : generates
  Devis ||--o| Contrat : becomes
  Devis ||--o| Facture : converts
  Contrat ||--o{ Facture : schedules
  Facture ||--o{ Paiement : receives
  Paiement ||--o| Ecriture : posts

  Contrat ||--o| Document : attached
  Document ||--o| EnvelopeSignature : signed_via

  ApplicationMega ||--o{ MappingUtilisateurApp : maps
  User ||--o{ MappingUtilisateurApp : linked
  ApplicationMega ||--o{ MetriqueProduit : reports
  ApplicationMega ||--o{ Abonnement : related

  Collaborateur ||--o| User : account
  Projet ||--o{ Affectation : staffed
  Collaborateur ||--o{ Affectation : assigned
```

## 4. Relations clés (texte)

| De | Vers | Cardinalité | Sens métier |
|----|------|-------------|-------------|
| Organisation | Contact | 1-N | Interlocuteurs |
| Opportunity | Devis | 1-N | Propositions |
| Devis | Facture | 0-1 / N | Conversion |
| Facture | Paiement | 1-N | Encaissements / remises |
| Paiement | Ecriture | 0-1 | Impact trésorerie |
| Contrat | Abonnement | 0-1 | Engagement récurrent |
| User | MappingUtilisateurApp | 1-N | Accès multi-apps |
| ApplicationMega | MetriqueProduit | 1-N | Snapshots |
| Projet | Organisation | N-1 | Client porteur |
| Ticket | Organisation | N-1 | Demandeur |

## 5. Entités partagées entre modules

| Entité | Modules consommateurs |
|----------|----------------------|
| `Organisation` | CRM, Contrats, Facturation, Projets, Support, Solutions |
| `User` / `Collaborateur` | Admin, RH, Projets, Audit |
| `Document` | Contrats, Facturation, RH, Juridique, Achats |
| `ApplicationMega` | Solutions, Dashboard, Abonnements, Support |
| `Permission` | Tous (garde d’accès) |

## 6. Séparation Central vs externe

### Données **centrales** (PostgreSQL MEGA Central)
Tout le catalogue ci-dessus **sauf** le détail opérationnel des apps.

### Données **externes** (bases apps)
- Catalogues produits app.
- Transactions utilisateurs finaux.
- Contenu métier spécifique DropOne / EVB.
- Billing natif produit (si distinct de la facturation MEGA B2B).

### Données **répliquées / dérivées**
- `MetriqueProduit` (agrégats).
- Identifiants externes (`externalId`) sur mappings.
- Statuts miroir (abonnement actif) pour pilotage.

## 7. Identifiants et traçabilité

- IDs internes : UUID / CUID.
- Références métier : `FAC-2026-00042`, `CTR-…` via `SequenceNumerotation`.
- `externalId` + `applicationId` pour corrélation multi-systèmes.
- `createdAt` / `updatedAt` / `createdBy` systématiques sur agrégats critiques.

## 8. Soft rules de conception data

1. Une **Organisation** ne se duplique pas par module.
2. Un **Paiement** porte soit une écriture, soit un flag « hors trésorerie » (ex. abandon), jamais les deux silencieusement.
3. Les documents signés sont **immuables** (nouvelle version si correction).
4. Les credentials connecteurs sont chiffrés / coffre, jamais en clair.
5. Les métriques produits sont des **snapshots**, pas la vérité transactionnelle de l’app.

## 9. Prochaine étape data (hors scope actuel)

- Schéma Prisma détaillé module par module.
- Dictionnaire de données (champs, nullability, index).
- Stratégie de rétention / RGPD (si applicable aux données clients).
