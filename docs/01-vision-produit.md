# 01 — Vision produit

## 1. Problème à résoudre

MEGA développe des solutions numériques et délivre des prestations informatiques. Aujourd’hui, les besoins de gestion d’entreprise (clients, contrats, facturation, RH, projets, documents, support) et d’administration des produits (DropOne, En Vrai Boutik, etc.) risquent de se disperser dans des outils séparés.

Sans système central :

- la vision consolidée (revenus, clients, abonnements, activité) est difficile ;
- les permissions et identités se dupliquent ;
- chaque nouvelle solution réinvente son administration ;
- les processus (devis → contrat → facture → paiement) manquent de continuité.

## 2. Vision

**MEGA Central** est le **système d’information unique** de l’entreprise :

> Un ERP/CRM modulaire qui orchestre l’activité interne de MEGA **et** administre ses solutions numériques via des intégrations standardisées (SSO, API, événements), sans forcer une base de données unique.

## 3. Objectifs stratégiques

1. **Unifier** la gestion commerciale, contractuelle, financière et opérationnelle.
2. **Centraliser** l’identité, les droits et la supervision des applications MEGA.
3. **Consolider** statistiques, revenus et abonnements multi-produits.
4. **Industrialiser** les processus (validation, signature, facturation, support).
5. **Évoluer** module par module sans bloquer l’exploitation.

## 4. Utilisateurs cibles

| Profil | Besoins principaux |
|--------|-------------------|
| Direction | Pilotage, tableaux de bord, validations stratégiques |
| Commercial / Account | Prospects, clients, devis, contrats |
| Finance / Comptabilité | Factures, paiements, écritures, trésorerie |
| RH | Collaborateurs, recrutement, absences |
| Chef de projet | Projets, tâches, charge, livrables |
| Support | Tickets, SLA, maintenance |
| Admin technique / Ops | Apps connectées, SSO, journaux, sécurité |
| Collaborateur | Accès limité à ses modules / données |

## 5. Principes produit

1. **API-first** — toute capacité exposable via API (UI et apps externes).
2. **Modularité** — domaines découplés, contrats d’interface clairs.
3. **Source de vérité unique par domaine** — pas de duplication silencieuse.
4. **Central ≠ monolithique métier** — les apps MEGA restent autonomes.
5. **Sécurité par défaut** — moindre privilège, audit, séparation des données sensibles.
6. **Évolutivité progressive** — monolithe modulaire d’abord, extraction ciblée ensuite si besoin.
7. **Observabilité** — journalisation, monitoring, traçabilité des opérations critiques.

## 6. Périmètre inclus (cible)

- Administration générale et identité.
- CRM / commercial / clients / partenaires.
- Contrats, devis, facturation, paiements.
- Comptabilité et finances (niveau entreprise, pas un logiciel comptable légal exhaustif dès le MVP).
- RH et recrutement.
- Projets et planification.
- Documents et signature électronique.
- Achats, fournisseurs, stocks légers.
- Actifs informatiques.
- Support et maintenance.
- Hub d’administration des solutions MEGA.
- Juridique / administratif.
- Abonnements et charges récurrentes.
- Notifications et automatisations.

## 7. Hors périmètre (phase architecture / MVP futur)

- Remplacement immédiat de tous les outils existants.
- Microservices généralisés.
- Comptabilité légale complète multi-pays dès le jour 1.
- Fusion des bases de données des solutions MEGA.
- Interfaces finales et branding détaillés (phase UX ultérieure).

## 8. Proposition de valeur

| Pour MEGA | Bénéfice |
|-----------|----------|
| Direction | Une vision consolidée multi-activités et multi-produits |
| Équipes | Processus continus (lead → revenu → delivery → support) |
| Produits MEGA | Back-offices autonomes + gouvernance centrale |
| Croissance | Ajout d’une nouvelle solution sans refonte du cœur |

## 9. Critères de succès (haut niveau)

- Un utilisateur se connecte une fois (SSO) et accède à Central + apps autorisées.
- Un client MEGA est une entité unique réutilisable (projets, contrats, factures).
- Une facture et un paiement sont traçables jusqu’à l’écriture / le produit concerné.
- Une nouvelle application MEGA peut être enregistrée et branchée via un connecteur standard.
- Toute action sensible est auditable.

## 10. Décision fondatrice

MEGA Central est un **cœur d’entreprise + hub d’intégration**, pas un super back-office unique qui absorbe la logique métier de chaque produit.

```mermaid
flowchart LR
  subgraph Central["MEGA Central"]
    ERP[Modules ERP/CRM]
    ID[Identité & Permissions]
    HUB[Hub Solutions]
  end
  D1[DropOne]
  EVB[En Vrai Boutik]
  FX[Future App]
  ID --> D1
  ID --> EVB
  ID --> FX
  HUB <-->|API / Events| D1
  HUB <-->|API / Events| EVB
  HUB <-->|API / Events| FX
  ERP --- ID
  ERP --- HUB
```
