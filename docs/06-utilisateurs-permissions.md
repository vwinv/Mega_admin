# 06 — Utilisateurs et permissions

## 1. Objectifs

- Accès **flexible** pour une entreprise en croissance.
- Contrôle **fin** (module → sous-module → action).
- Support des **applications connectées**.
- Circuits de **validation** pour opérations sensibles.
- Traçabilité complète.

## 2. Types de comptes

| Type | Description |
|------|-------------|
| Administrateur système | Configuration globale, users, apps, secrets |
| Direction | Pilotage, validations stratégiques, lecture large |
| Responsable département | Droits étendus sur son domaine + validations |
| Collaborateur | Droits opérationnels sur modules affectés |
| Accès limité / lecture | Consultation restreinte |
| Compte technique | M2M (connecteurs apps, jobs) — pas d’UI |

## 3. Modèle de permissions

### Structure

```text
Permission = resource + action [+ scope]
Exemples :
  factures:lire
  factures:creer
  factures:valider
  factures:exporter
  solutions.dropone:admin
  finance.ecritures:creer
```

### Actions standard

`consulter` · `creer` · `modifier` · `supprimer` · `valider` · `exporter` · `assigner` · `signer`

### Niveaux d’assignation

1. **Rôle** (ensemble de permissions) — principal.
2. **Override utilisateur** (grant/deny exceptionnel) — rare, audité.
3. **Entitlement application** (scopes OAuth / flags app).

```mermaid
flowchart LR
  U[User] --> UR[UserRole]
  UR --> R[Role]
  R --> RP[RolePermission]
  RP --> P[Permission]
  U --> UE[UserEntitlementApp]
  UE --> APP[ApplicationMega]
```

## 4. Rôles de départ (catalogue suggéré)

| Rôle | Intent |
|------|--------|
| `ADMIN` | Super administration Central |
| `DIRECTION` | Dashboard + validations clés |
| `RESP_COMMERCIAL` | CRM, clients, devis, contrats |
| `COMMERCIAL` | CRM limité à son portefeuille |
| `RESP_FINANCE` | Facturation + finance + validations seuils |
| `COMPTABLE` | Saisie et consultation finance |
| `RESP_RH` | RH / recrutement |
| `CHEF_PROJET` | Projets / tâches / charge |
| `SUPPORT` | Tickets / SLA |
| `RESP_SOLUTIONS` | Hub apps, sync, mappings |
| `LECTURE` | Lecture seule ciblée |

Les rôles sont **composables** ; un user peut en avoir plusieurs.

## 5. Matrice (extrait)

| Ressource | ADMIN | DIRECTION | RESP_FINANCE | COMMERCIAL | SUPPORT |
|-----------|:-----:|:---------:|:------------:|:----------:|:-------:|
| Users | CRUD | L | — | — | — |
| Dashboard global | L | L | L | — | — |
| Clients | CRUD | L | L | CRU* | L* |
| Devis | CRUD | V | L | CRUD* | — |
| Factures | CRUD | V | CRUD/V | L* | — |
| Écritures | CRUD | L | CRUD/V | — | — |
| Tickets | L | L | — | L* | CRUD |
| Apps MEGA | CRUD | L | L | — | L |
| Audit | L | L | L | — | — |

\* = restreint au portefeuille / clients assignés (ABAC).

## 6. ABAC (attributs) — complément RBAC

Au-delà des rôles, filtrer par :

- **portefeuille commercial** (`ownerId`) ;
- **département** ;
- **application** ;
- **sensibilité** (salaires, secrets connecteurs).

Exemple : un commercial `consulter` clients **uniquement** si `client.ownerId = user.id` ou équipe.

## 7. Circuits de validation

| Opération | Seuil / condition | Validateurs |
|-----------|-------------------|-------------|
| Dépenses / écritures | ≥ seuil paramétrable | Direction / RESP_FINANCE |
| Remise / abandon créance | > X % ou montant | Direction |
| Contrat | montant / durée | Direction ou RESP_COMMERCIAL |
| Demande d’achat | ≥ seuil | RESP_FINANCE |
| Publication app en prod | toujours | ADMIN + RESP_SOLUTIONS |

États typiques : `BROUILLON` → `EN_VALIDATION` → `APPROUVE` / `REFUSE`.

## 8. Données sensibles

| Donnée | Protection |
|--------|------------|
| Salaires / RH | Rôle RH + audit |
| Credentials apps | ADMIN / RESP_SOLUTIONS, coffre chiffré |
| Documents juridiques | ACL documentaire |
| Impayés clients | Finance + commercial concerné |

Masquage UI + refus API si permission absente.

## 9. Cycle de vie utilisateur

1. Invitation email / création admin.
2. Activation compte.
3. Assignation rôles + entitlements apps.
4. SSO apps.
5. Suspension (désactivation) sans suppression.
6. Offboarding : révocation sessions + mappings.

## 10. Comptes techniques

- Type `SERVICE`.
- Auth client_credentials.
- Permissions minimales (`solutions:metrics:write`, etc.).
- Rotation de secret obligatoire.
- Pas de login interactif.

## 11. Audit des accès

Journaliser au minimum :

- login / logout / échecs ;
- changements de rôles ;
- validations ;
- accès exports ;
- opérations sur credentials ;
- sync manuelles.

## 12. Principes

1. Deny by default.
2. Least privilege.
3. Séparer **identité** et **autorisation**.
4. Toute élévation de privilège est auditable.
5. Les apps connectées ne font pas confiance aveuglée : elles vérifient JWT + scopes.
