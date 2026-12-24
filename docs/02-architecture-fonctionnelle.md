# 02 — Architecture fonctionnelle

## Vue d’ensemble des modules

```mermaid
flowchart TB
  DASH[01 Direction & Dashboard]
  CRM[02 CRM Commercial]
  CLI[03 Clients & Partenaires]
  CTR[04 Contrats]
  FAC[05 Devis Facturation Paiements]
  FIN[06 Comptabilité & Finances]
  RH[07 RH & Recrutement]
  PRJ[08 Projets]
  DOC[09 Documents & Signature]
  ACH[10 Achats Fournisseurs Stocks]
  AST[11 Actifs IT]
  SUP[12 Support]
  SOL[13 Solutions MEGA]
  JUR[14 Admin & Juridique]
  ABO[15 Abonnements & Charges]
  ADM[16 Admin Utilisateurs]
  NOT[17 Notifications & Automations]

  CRM --> CLI
  CRM --> FAC
  CLI --> CTR
  CTR --> FAC
  FAC --> FIN
  CTR --> DOC
  FAC --> DOC
  PRJ --> CLI
  PRJ --> RH
  SOL --> ABO
  SOL --> FAC
  ABO --> FIN
  SUP --> CLI
  SUP --> AST
  ACH --> FIN
  ADM --> NOT
  DASH --- CRM
  DASH --- FIN
  DASH --- PRJ
  DASH --- SOL
```

### Modules transversaux (ajoutés)

| Module transversal | Rôle |
|--------------------|------|
| **Identité & Accès** (dans 16) | SSO, rôles, permissions |
| **Audit & Conformité** | Journal immuable des actions sensibles |
| **Fichiers & Stockage** | Abstraction storage (Blob/S3) |
| **Référentiel Entreprise** | Paramètres, devises, numérotation, calendrier |
| **Intégrations** (dans 13) | Connecteurs apps, webhooks, sync jobs |

---

## 1. Direction et tableau de bord

**Objectif :** offrir une vue consolidée pour piloter l’entreprise et les produits.

### Sous-modules
- Tableaux de bord direction
- Indicateurs commerciaux
- Indicateurs financiers
- Indicateurs projets / charge
- Indicateurs solutions MEGA
- Alertes de pilotage

### Fonctionnalités clés
- Agrégation KPI (CA, encaissements, pipeline, marge, MRR)
- Filtres période / produit / client
- Alertes (impayés, SLA, seuils caisse, contrats à échéance)
- Exports synthèse

### Entités
`DashboardWidget`, `KpiSnapshot`, `AlertePilotage`

### Relations
Lit (en lecture) CRM, Finance, Projets, Solutions, Abonnements, Support.

### Workflows
1. Calcul périodique des KPI → snapshots  
2. Détection seuil → alerte → notification direction

### Permissions
`dashboard:lire`, `dashboard:exporter`, `kpi:exporter`

---

## 2. CRM et gestion commerciale

**Objectif :** gérer le cycle commercial de la prospection à l’opportunité gagnée.

### Sous-modules
- Prospects (leads)
- Opportunités / pipeline
- Activités commerciales (appels, RDV, notes)
- Campagnes / sources
- Objectifs commerciaux

### Fonctionnalités
- Qualification lead, scoring simple
- Conversion prospect → client / contact
- Pipeline par étapes
- Relances et rappels
- Attribution commercial

### Entités
`Prospect`, `Opportunity`, `ActiviteCommerciale`, `SourceLead`, `ObjectifCommercial`

### Relations
→ Clients (3), Devis (5), Projets (8), Notifications (17)

### Workflows
Prospect créé → qualification → opportunité → devis → gagné/perdu

### Événements
`prospect.created`, `opportunity.won`, `opportunity.lost`

### Permissions
`crm:*` (lire/créer/modifier/supprimer/exporter)

---

## 3. Gestion des clients et partenaires

**Objectif :** référentiel unique des organisations et contacts liés à MEGA.

### Sous-modules
- Clients (personnes morales / physiques)
- Contacts
- Partenaires / revendeurs
- Comptes de facturation
- Segmentation & tags

### Fonctionnalités
- Fiche 360° (contrats, factures, projets, tickets, apps)
- Multi-contacts / rôles chez le client
- Lien vers solutions consommées
- Fusion / dédoublonnage (conception)

### Entités
`Organisation`, `Contact`, `Partenaire`, `Segment`, `RelationOrganisation`

### Relations
Cœur partagé avec presque tous les modules.

### Permissions
`clients:*`, restriction par portefeuille commercial possible (ABAC)

---

## 4. Gestion des contrats

**Objectif :** formaliser les engagements (prestations, licence, maintenance, SLA).

### Sous-modules
- Catalogue types de contrats
- Cycle de vie (brouillon → signature → actif → renouvellement → résilié)
- Avenants
- Obligations / jalons contractuels
- SLA

### Fonctionnalités
- Génération depuis devis gagné
- Lien documents & signature
- Alertes d’échéance / reconduction
- Historique des versions

### Entités
`Contrat`, `Avenant`, `Clause`, `ObligationContractuelle`, `Sla`

### Relations
Clients, Devis, Documents/Signature, Facturation, Abonnements, Projets

### Workflows
Devis accepté → contrat → signature → activation → facturation récurrente éventuelle

### Événements
`contrat.signed`, `contrat.activated`, `contrat.expiring`

---

## 5. Devis, facturation et paiements

**Objectif :** produire et suivre les documents commerciaux monétaires.

### Sous-modules
- Devis
- Factures / avoirs
- Paiements & rapprochements simples
- Remises / abandons de créance
- Numérotation & séquences
- Relances d’impayés

### Fonctionnalités
- Conversion devis → facture / contrat
- Facturation partielle / acomptes
- Paiements multi-modes
- Mention remise / abandon sur reçu
- Lien écritures comptables

### Entités
`Devis`, `LigneDevis`, `Facture`, `LigneFacture`, `Paiement`, `Avoir`, `SequenceNumerotation`

### Relations
Clients, Contrats, Finance, Documents, Solutions (revenus produit)

### Workflows
Devis → acceptation → facture → paiement → écriture

### Événements
`devis.accepted`, `facture.issued`, `paiement.received`, `facture.overdue`

---

## 6. Comptabilité et finances

**Objectif :** tracer la réalité financière entreprise (trésorerie, écritures, budgets).

### Sous-modules
- Plan comptable / catégories
- Journal & petite caisse
- Trésorerie
- Budgets
- Impôts / TVA (niveau opérationnel)
- Contrôles & rapprochements
- Codes budgétaires / enveloppes

### Fonctionnalités
- Écritures liées aux paiements / dépenses
- Soldes, flux mensuels
- Approbations au-delà d’un seuil
- Exports pour expert-comptable

### Entités
`Compte`, `Ecriture`, `Journal`, `Caisse`, `BudgetLigne`, `TvaPeriode`, `Rapprochement`

### Relations
Facturation, Achats, Abonnements, RH (paie future), Solutions

### Permissions
Fortement restreintes : `finance:lire`, `finance:saisir`, `finance:valider`, `finance:exporter`

---

## 7. Ressources humaines et recrutement

**Objectif :** gérer le capital humain et le recrutement.

### Sous-modules
- Collaborateurs & dossiers RH
- Organisation (équipes, postes)
- Recrutement (offres, candidatures, entretiens)
- Absences / congés
- Onboarding / offboarding
- Compétences

### Entités
`Collaborateur`, `Poste`, `Equipe`, `OffreEmploi`, `Candidature`, `Entretien`, `Absence`

### Relations
Projets (affectation), Admin (compte utilisateur), Documents, Juridique (contrats de travail)

### Workflows
Candidature → entretien → offre → embauche → création utilisateur → onboarding

### Événements
`collaborateur.hired`, `absence.requested`, `absence.approved`

---

## 8. Gestion des projets et planification

**Objectif :** planifier et suivre la delivery (prestations, builds, intégrations).

### Sous-modules
- Projets / missions
- Tâches & jalons
- Affectation ressources
- Temps passé (timesheets)
- Risques / livrables

### Entités
`Projet`, `Tache`, `Jalon`, `Affectation`, `TempsPasse`, `Livrable`

### Relations
Clients, Contrats, RH, Documents, Facturation (avenants / jalons facturables)

### Workflows
Contrat signé → projet ouvert → affectations → suivi → clôture

---

## 9. Gestion documentaire et signature électronique

**Objectif :** stocker, classer, faire signer et conserver les preuves.

### Sous-modules
- Bibliothèque documentaire
- Versions & métadonnées
- Parcours de signature
- Preuves / audit de signature
- Modèles de documents

### Entités
`Document`, `VersionDocument`, `DossierDocumentaire`, `EnvelopeSignature`, `DestinataireSignature`, `ChampSignature`, `PreuveSignature`

### Relations
Contrats, Devis, Factures, RH, Juridique, Achats

### Workflows
Document généré → champs → invitations → signatures → PDF verrouillé → archivage

### Événements
`signature.requested`, `signature.completed`, `document.archived`

---

## 10. Achats, fournisseurs et stocks

**Objectif :** gérer les dépenses d’achat et un stock léger (matériel / licences).

### Sous-modules
- Fournisseurs
- Demandes d’achat / commandes
- Réceptions
- Stocks (optionnel, simple)
- Factures fournisseurs

### Entités
`Fournisseur`, `DemandeAchat`, `CommandeAchat`, `LigneCommande`, `Reception`, `ArticleStock`, `FactureFournisseur`

### Relations
Finance (dépenses), Actifs IT (immobilisations), Documents

### Workflows
Demande → validation → commande → réception → facture fournisseur → paiement

---

## 11. Gestion des actifs informatiques

**Objectif :** inventaire du parc (postes, serveurs, licences, périphériques).

### Sous-modules
- Inventaire équipements
- Affectation collaborateurs
- Licences logicielles
- Maintenance préventive
- Cycle de vie (achat → réforme)

### Entités
`Equipement`, `LicenceLogicielle`, `AffectationEquipement`, `InterventionMaintenance`

### Relations
Achats, Support, RH, Finances (amortissements futurs)

---

## 12. Support et maintenance

**Objectif :** traiter tickets clients / internes et suivre les SLA.

### Sous-modules
- Tickets
- Files / catégories
- SLA & priorités
- Base de connaissance
- Maintenance planifiée

### Entités
`Ticket`, `MessageTicket`, `SlaPolicy`, `ArticleKnowledge`, `MaintenancePlanifiee`

### Relations
Clients, Contrats (SLA), Solutions, Actifs, Projets

### Événements
`ticket.created`, `ticket.escalated`, `ticket.resolved`, `sla.breached`

---

## 13. Administration des solutions MEGA

**Objectif :** hub d’intégration et de gouvernance des applications produites par MEGA.

### Sous-modules
- Catalogue des applications
- Environnements (prod/staging)
- Connecteurs & credentials
- Mapping utilisateurs app ↔ Central
- Stats consolidées
- Revenus / abonnements par produit
- Webhooks & sync jobs
- Santé des intégrations

### Entités
`ApplicationMega`, `EnvironnementApp`, `Connecteur`, `CredentialSecurise`, `MappingUtilisateurApp`, `SyncJob`, `WebhookEndpoint`, `MetriqueProduit`

### Relations
Identité, Abonnements, Facturation, Dashboard, Audit

> Détail : voir [03-centralisation-solutions.md](03-centralisation-solutions.md).

---

## 14. Gestion administrative et juridique

**Objectif :** formalités, conformité, documents légaux, assurance, litiges.

### Sous-modules
- Registre des actes / décisions
- Obligations légales & échéances
- Litiges
- Assurances
- Mentions légales / politiques

### Entités
`ActeAdministratif`, `ObligationLegale`, `Litige`, `PoliceAssurance`

### Relations
Documents, Contrats, Finance, RH

---

## 15. Abonnements et charges récurrentes

**Objectif :** gérer les revenus récurrents (produits) et les charges récurrentes (entreprise).

### Sous-modules
- Abonnements clients (liés solutions)
- Plans / tarifs
- Renouvellements / résiliations
- Charges récurrentes (loyer, SaaS, telecom…)
- Prévisions MRR / charges

### Entités
`PlanAbonnement`, `Abonnement`, `CycleFacturation`, `ChargeRecurrente`, `EcheanceRecurrente`

### Relations
Solutions, Clients, Facturation, Finance

### Workflows
Souscription → facturation périodique → paiement → renouvellement / churn

---

## 16. Administration générale, utilisateurs et permissions

**Objectif :** gouverner l’accès au système et les paramètres d’entreprise.

### Sous-modules
- Utilisateurs & invitations
- Rôles & permissions
- Organisation (départements)
- Paramètres entreprise
- Sessions & sécurité compte
- Audit logs (consultation)

### Entités
`User`, `Role`, `Permission`, `RolePermission`, `UserRole`, `Departement`, `ParametreEntreprise`, `Session`, `AuditLog`

> Détail : voir [06-utilisateurs-permissions.md](06-utilisateurs-permissions.md).

---

## 17. Notifications et automatisations

**Objectif :** transporter l’information et orchestrer les automatismes légers.

### Sous-modules
- Centre de notifications in-app
- Email / canaux
- Règles d’automatisation
- Files de jobs
- Modèles de messages

### Entités
`Notification`, `PreferenceNotification`, `AutomationRule`, `Job`, `EmailTemplate`

### Relations
Tous les modules producteurs d’événements

---

## Matrice de dépendances (résumé)

| Module | Dépend fortement de |
|--------|---------------------|
| Dashboard | Finance, CRM, Projets, Solutions |
| Contrats | Clients, Documents |
| Facturation | Clients, Contrats, Finance |
| Projets | Clients, RH, Contrats |
| Solutions | Identité, Abonnements, Audit |
| Support | Clients, Contrats, Solutions |
| Achats | Fournisseurs, Finance |

## Règle d’or de découpage

Un module **possède** ses agrégats et **publie** des événements.  
Les autres modules **consomment** via API interne / bus d’événements, sans écrire directement dans les tables étrangères (sauf lectures contrôlées / vues).
