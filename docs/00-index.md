# Index de la documentation architecturale

## Objectif

Ce dossier formalise l’**architecture fonctionnelle et technique** de MEGA Central (CRM / ERP) **avant** tout développement.

## Ordre de lecture recommandé

1. [01 — Vision produit](01-vision-produit.md)  
   Pourquoi le système existe, pour qui, et quels principes le guident.

2. [02 — Architecture fonctionnelle](02-architecture-fonctionnelle.md)  
   Cartographie des modules, sous-modules, dépendances et responsabilités.

3. [03 — Centralisation des solutions MEGA](03-centralisation-solutions.md)  
   Comment DropOne, En Vrai Boutik et les futures apps s’intègrent sans fusionner leurs données.

4. [04 — Architecture technique](04-architecture-technique.md)  
   Stack Next.js, organisation code, événements, fichiers, sécurité, ops.

5. [05 — Modèle de données](05-modele-donnees.md)  
   Entités principales, relations, données centrales vs données des apps connectées.

6. [06 — Utilisateurs et permissions](06-utilisateurs-permissions.md)  
   Modèle d’accès, rôles, actions, validations.

7. [07 — Workflows et automatisations](07-workflows-automatisations.md)  
   Chaînes métier transversales et événements.

8. [08 — Principes et roadmap](08-principes-et-roadmap.md)  
   Décisions structurantes, hors-périmètre, phases de livraison.

## Glossaire rapide

| Terme | Sens |
|-------|------|
| **MEGA Central** | Le CRM/ERP cœur (ce produit) |
| **Solution / Application connectée** | Produit logiciel MEGA (ex. DropOne) avec son propre back-office |
| **Tenant logique** | Périmètre d’isolation d’une solution connectée |
| **Module** | Domaine fonctionnel du cœur (Finance, RH, CRM…) |
| **Événement métier** | Signal interne déclenchant automatisations / sync |
| **SSO** | Authentification unique vers Central et apps connectées |

## Conventions de documentation

- Les diagrammes sont en **Mermaid**.
- Les listes de fonctionnalités sont **descriptives** (conception), pas des specs d’écran.
- Les entités sont nommées en français métier ; les noms techniques (tables/API) seront figés à la phase d’implémentation.