import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";
import {
  DEFAULT_CASH_ACCOUNTS,
  DEFAULT_LEDGER_ACCOUNTS,
} from "../src/lib/finance";

const prisma = new PrismaClient();

const PERMISSIONS: Array<{
  code: string;
  resource: string;
  action: string;
  description: string;
}> = [
  { code: "dashboard:consulter", resource: "dashboard", action: "consulter", description: "Voir le tableau de bord" },
  { code: "users:consulter", resource: "users", action: "consulter", description: "Lister les utilisateurs" },
  { code: "users:creer", resource: "users", action: "creer", description: "Créer un utilisateur" },
  { code: "users:modifier", resource: "users", action: "modifier", description: "Modifier un utilisateur" },
  { code: "roles:consulter", resource: "roles", action: "consulter", description: "Voir les rôles" },
  { code: "roles:modifier", resource: "roles", action: "modifier", description: "Gérer les rôles" },
  { code: "audit:consulter", resource: "audit", action: "consulter", description: "Consulter les journaux d'audit" },
  { code: "clients:consulter", resource: "clients", action: "consulter", description: "Voir les clients" },
  { code: "clients:creer", resource: "clients", action: "creer", description: "Créer un client" },
  { code: "clients:modifier", resource: "clients", action: "modifier", description: "Modifier un client" },
  { code: "clients:supprimer", resource: "clients", action: "supprimer", description: "Supprimer un client" },
  { code: "apporteurs:consulter", resource: "apporteurs", action: "consulter", description: "Voir les apporteurs d'affaires" },
  { code: "apporteurs:creer", resource: "apporteurs", action: "creer", description: "Créer un apporteur" },
  { code: "apporteurs:modifier", resource: "apporteurs", action: "modifier", description: "Modifier un apporteur" },
  { code: "apporteurs:supprimer", resource: "apporteurs", action: "supprimer", description: "Supprimer un apporteur" },
  { code: "contrats:consulter", resource: "contrats", action: "consulter", description: "Voir les contrats" },
  { code: "contrats:creer", resource: "contrats", action: "creer", description: "Créer un contrat" },
  { code: "contrats:modifier", resource: "contrats", action: "modifier", description: "Modifier un contrat" },
  { code: "contrats:supprimer", resource: "contrats", action: "supprimer", description: "Supprimer un contrat" },
  { code: "devis:consulter", resource: "devis", action: "consulter", description: "Voir les devis" },
  { code: "devis:creer", resource: "devis", action: "creer", description: "Créer un devis" },
  { code: "devis:modifier", resource: "devis", action: "modifier", description: "Modifier un devis" },
  { code: "devis:supprimer", resource: "devis", action: "supprimer", description: "Supprimer un devis" },
  { code: "factures:consulter", resource: "factures", action: "consulter", description: "Voir les factures" },
  { code: "factures:creer", resource: "factures", action: "creer", description: "Créer une facture" },
  { code: "factures:modifier", resource: "factures", action: "modifier", description: "Modifier une facture" },
  { code: "factures:supprimer", resource: "factures", action: "supprimer", description: "Supprimer une facture" },
  { code: "paiements:consulter", resource: "paiements", action: "consulter", description: "Voir les paiements et reçus" },
  { code: "paiements:creer", resource: "paiements", action: "creer", description: "Enregistrer un paiement" },
  { code: "finance:consulter", resource: "finance", action: "consulter", description: "Voir la comptabilité" },
  { code: "finance:creer", resource: "finance", action: "creer", description: "Saisir des écritures" },
  { code: "finance:modifier", resource: "finance", action: "modifier", description: "Modifier le plan et annuler des écritures" },
  { code: "rh:consulter", resource: "rh", action: "consulter", description: "Voir le module RH et les candidatures" },
  { code: "rh:modifier", resource: "rh", action: "modifier", description: "Mettre à jour les candidatures" },
  { code: "documents:consulter", resource: "documents", action: "consulter", description: "Voir la GED" },
  { code: "documents:creer", resource: "documents", action: "creer", description: "Déposer des documents" },
  { code: "documents:modifier", resource: "documents", action: "modifier", description: "Mettre à jour / versionner des documents" },
  { code: "documents:supprimer", resource: "documents", action: "supprimer", description: "Supprimer des documents" },
  { code: "projets:consulter", resource: "projets", action: "consulter", description: "Voir les projets" },
  { code: "projets:creer", resource: "projets", action: "creer", description: "Créer un projet" },
  { code: "projets:modifier", resource: "projets", action: "modifier", description: "Modifier projets, tâches et jalons" },
  { code: "projets:supprimer", resource: "projets", action: "supprimer", description: "Supprimer un projet" },
  { code: "solutions:consulter", resource: "solutions", action: "consulter", description: "Voir les apps MEGA" },
];

const ROLES: Array<{
  code: string;
  name: string;
  description: string;
  permissions: string[] | "*";
}> = [
  {
    code: "ADMIN",
    name: "Administrateur",
    description: "Accès complet à MEGA Central",
    permissions: "*",
  },
  {
    code: "DIRECTION",
    name: "Direction",
    description: "Pilotage et consultation large",
    permissions: [
      "dashboard:consulter",
      "clients:consulter",
      "apporteurs:consulter",
      "contrats:consulter",
      "devis:consulter",
      "factures:consulter",
      "paiements:consulter",
      "finance:consulter",
      "finance:creer",
      "finance:modifier",
      "rh:consulter",
      "rh:modifier",
      "documents:consulter",
      "documents:creer",
      "documents:modifier",
      "projets:consulter",
      "projets:creer",
      "projets:modifier",
      "solutions:consulter",
      "audit:consulter",
      "users:consulter",
      "roles:consulter",
    ],
  },
  {
    code: "COLLABORATEUR",
    name: "Collaborateur",
    description: "Accès opérationnel de base",
    permissions: [
      "dashboard:consulter",
      "clients:consulter",
      "apporteurs:consulter",
      "contrats:consulter",
      "devis:consulter",
      "factures:consulter",
      "paiements:consulter",
      "finance:consulter",
      "finance:creer",
      "rh:consulter",
      "documents:consulter",
      "documents:creer",
      "projets:consulter",
      "projets:creer",
      "projets:modifier",
    ],
  },
];

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "mega" },
    update: {},
    create: {
      name: "MEGA",
      slug: "mega",
    },
  });

  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: {
        resource: p.resource,
        action: p.action,
        description: p.description,
      },
      create: p,
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const byCode = new Map(allPermissions.map((p) => [p.code, p]));

  for (const roleDef of ROLES) {
    const role = await prisma.role.upsert({
      where: { code: roleDef.code },
      update: {
        name: roleDef.name,
        description: roleDef.description,
        isSystem: true,
      },
      create: {
        code: roleDef.code,
        name: roleDef.name,
        description: roleDef.description,
        isSystem: true,
      },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });

    const codes =
      roleDef.permissions === "*"
        ? allPermissions.map((p) => p.code)
        : roleDef.permissions;

    for (const code of codes) {
      const permission = byCode.get(code);
      if (!permission) continue;
      await prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const passwordHash = await bcrypt.hash("Admin123!", 12);
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: "ADMIN" } });

  const admin = await prisma.user.upsert({
    where: { email: "admin@mega.local" },
    update: {
      passwordHash,
      status: "ACTIVE",
      firstName: "Admin",
      lastName: "MEGA",
    },
    create: {
      organizationId: org.id,
      email: "admin@mega.local",
      passwordHash,
      firstName: "Admin",
      lastName: "MEGA",
      type: "HUMAN",
      status: "ACTIVE",
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: adminRole.id },
  });

  // Données de démonstration dashboard (hors DropOne live)
  const treasuryCount = await prisma.treasuryMovement.count();
  if (treasuryCount === 0) {
    await prisma.treasuryMovement.createMany({
      data: [
        {
          direction: "IN",
          amount: 450000,
          label: "Paiement client Theta Ingénierie",
          category: "facture",
          source: "manuel",
        },
        {
          direction: "IN",
          amount: 180000,
          label: "Prestation conseil MEGA",
          category: "prestation",
          source: "manuel",
        },
        {
          direction: "OUT",
          amount: 85000,
          label: "Abonnement cloud / infra",
          category: "charge",
          source: "manuel",
        },
        {
          direction: "OUT",
          amount: 120000,
          label: "Achat matériel IT",
          category: "achat",
          source: "manuel",
        },
      ],
    });
  }

  const disbursementCount = await prisma.disbursementRequest.count();
  if (disbursementCount === 0) {
    await prisma.disbursementRequest.createMany({
      data: [
        {
          title: "Avance frais mission Dakar",
          amount: 75000,
          requester: "Aminata Sow",
          status: "INVALIDATED",
          reason: "Justificatifs incomplets",
          decidedAt: new Date(),
        },
        {
          title: "Achat licences design",
          amount: 45000,
          requester: "Nielle Pascale",
          status: "INVALIDATED",
          reason: "Hors budget Q4",
          decidedAt: new Date(),
        },
        {
          title: "Remboursement transport",
          amount: 15000,
          requester: "Admin MEGA",
          status: "PENDING",
        },
      ],
    });
  }

  const offerCount = await prisma.jobOffer.count();
  if (offerCount === 0) {
    await prisma.jobOffer.createMany({
      data: [
        {
          slug: "apporteur-daffaires",
          title: "Apporteur d’affaires",
          kind: "REFERRER",
          status: "PUBLISHED",
          location: "Sénégal",
          contractType: "Partenariat",
          excerpt:
            "Recommandez MEGA à votre réseau et percevez une commission.",
          description:
            "MEGA recherche des apporteurs d’affaires pour présenter ses prestations numériques (sites, apps, conseil) auprès d’entreprises et d’institutions.",
          requirements:
            "Réseau professionnel, aisance relationnelle, compréhension des besoins digitaux.",
          publishedAt: new Date(),
        },
        {
          slug: "developpeur-full-stack",
          title: "Développeur Full Stack",
          kind: "JOB",
          status: "PUBLISHED",
          department: "Tech",
          location: "Dakar",
          contractType: "CDI",
          excerpt: "Concevoir et livrer les produits MEGA.",
          description:
            "Vous rejoignez l’équipe produit pour développer les solutions MEGA et les projets clients.",
          requirements: "Next.js / Node, bases de données, autonomie.",
          publishedAt: new Date(),
        },
      ],
    });
  }

  const applicationCount = await prisma.jobApplication.count();
  if (applicationCount === 0) {
    await prisma.jobApplication.createMany({
      data: [
        {
          fullName: "Awa Diop",
          email: "awa.diop@email.com",
          position: "Développeuse Full Stack",
          source: "carriere",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
        },
        {
          fullName: "Moussa Ndiaye",
          email: "moussa.ndiaye@email.com",
          position: "Chef de projet digital",
          source: "linkedin",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
        },
        {
          fullName: "Fatou Ba",
          email: "fatou.ba@email.com",
          position: "UX/UI Designer",
          source: "carriere",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50),
        },
      ],
    });
  }

  const emailCount = await prisma.inboundEmail.count();
  if (emailCount === 0) {
    await prisma.inboundEmail.createMany({
      data: [
        {
          fromName: "Client Commonwealth",
          fromEmail: "contact@commonwealth.sn",
          subject: "Validation maquette site",
          preview: "Bonjour, pouvez-vous confirmer les retours…",
          receivedAt: new Date(Date.now() - 1000 * 60 * 40),
        },
        {
          fromName: "PayDunya",
          fromEmail: "noreply@paydunya.com",
          subject: "Confirmation de paiement DropOne",
          preview: "Un paiement a été reçu sur votre compte…",
          receivedAt: new Date(Date.now() - 1000 * 60 * 120),
        },
        {
          fromName: "Fournisseur OVH",
          fromEmail: "billing@ovh.com",
          subject: "Facture mensuelle infrastructure",
          preview: "Votre facture du mois est disponible…",
          receivedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
          openedAt: new Date(Date.now() - 1000 * 60 * 60 * 7),
        },
      ],
    });
  }

  const clientCount = await prisma.client.count();
  if (clientCount === 0) {
    await prisma.client.create({
      data: {
        name: "Theta Ingénierie",
        legalName: "Theta Ingénierie SARL",
        type: "COMPANY",
        status: "ACTIVE",
        email: "contact@theta.sn",
        phone: "+221 33 000 00 00",
        city: "Dakar",
        country: "Sénégal",
        taxId: "NINEA-123456",
        notes: "Client site web / plateforme.",
        contacts: {
          create: {
            firstName: "Ibrahima",
            lastName: "Fall",
            email: "ibrahima@theta.sn",
            role: "Directeur",
            isPrimary: true,
          },
        },
      },
    });
    await prisma.client.create({
      data: {
        name: "Commonwealth School",
        type: "COMPANY",
        status: "ACTIVE",
        email: "admin@commonwealth.sn",
        city: "Dakar",
        contacts: {
          create: {
            firstName: "Aïssatou",
            lastName: "Sarr",
            email: "aissatou@commonwealth.sn",
            role: "Responsable IT",
            isPrimary: true,
          },
        },
      },
    });
    await prisma.client.create({
      data: {
        name: "Awa Diop",
        type: "INDIVIDUAL",
        status: "ACTIVE",
        email: "awa.diop@email.sn",
        phone: "+221 77 000 00 00",
        city: "Dakar",
        notes: "Cliente personne physique.",
      },
    });
  }

  const referrerCount = await prisma.referrer.count();
  if (referrerCount === 0) {
    await prisma.referrer.create({
      data: {
        name: "Moussa Ndiaye",
        email: "moussa.ndiaye@email.sn",
        phone: "+221 77 111 22 33",
        city: "Dakar",
        commissionRate: 10,
        status: "ACTIVE",
        notes: "Apporteur digital / PME.",
      },
    });
  }

  const contractCount = await prisma.contract.count();
  if (contractCount === 0) {
    const client = await prisma.client.findFirst({
      where: { name: "Theta Ingénierie" },
      include: { contacts: { where: { isPrimary: true }, take: 1 } },
    });
    const referrer = await prisma.referrer.findFirst();
    if (client) {
      const contact = client.contacts[0];
      await prisma.contract.create({
        data: {
          reference: `CTR-${new Date().getFullYear()}-0001`,
          title: `Prestation de services numériques — ${client.name}`,
          type: "SERVICE",
          status: "ACTIVE",
          clientId: client.id,
          referrerId: referrer?.id,
          partyName: client.legalName || client.name,
          partyAddress: [client.address, client.city, client.country]
            .filter(Boolean)
            .join(", "),
          partyNinea: client.taxId,
          partyRepresentative: contact
            ? `${contact.firstName} ${contact.lastName}${contact.role ? ` — ${contact.role}` : ""}`
            : null,
          partyPhone: client.phone,
          partyEmail: client.email,
          objectDescription:
            "Conception et développement d’un site web institutionnel, avec mise en production et formation.",
          referenceDocs: "Devis DEV-2026-014 · Cahier des charges v1",
          amount: 2500000,
          validationDays: 14,
          startDate: new Date(),
          endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
          templateKey: "contrat_service",
        },
      });
    }
  }

  const quoteCount = await prisma.quote.count();
  if (quoteCount === 0) {
    const client = await prisma.client.findFirst({
      where: { name: "Theta Ingénierie" },
    });
    if (client) {
      await prisma.quote.create({
        data: {
          reference: `DEV-${new Date().getFullYear()}-0001`,
          clientId: client.id,
          title: "Devis site web institutionnel",
          status: "SENT",
          applyTax: false,
          taxRate: 18,
          applyDiscount: false,
          subtotal: 2500000,
          taxAmount: 0,
          total: 2500000,
          notes: "Devis démo MEGA.",
          paymentTerms: "40 % à la commande, le reste à la livraison finale.",
          shareToken: "demo-quote-share-token",
          lines: {
            create: [
              {
                description:
                  "Conception & développement site vitrine\n- Maquettes\n- Intégration\n- Tests",
                duration: "15 j",
                quantity: 1,
                unitPrice: 2000000,
                amount: 2000000,
                position: 0,
              },
              {
                description: "Mise en production & formation",
                duration: "2 j",
                quantity: 1,
                unitPrice: 500000,
                amount: 500000,
                position: 1,
              },
            ],
          },
        },
      });
    }
  }

  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    const client = await prisma.client.findFirst({
      where: { name: "Theta Ingénierie" },
    });
    const adminUser = await prisma.user.findUnique({
      where: { email: "admin@mega.local" },
    });
    if (client && adminUser) {
      await prisma.project.create({
        data: {
          reference: `PRJ-${new Date().getFullYear()}-0001`,
          name: "Site institutionnel Theta",
          description: "Conception et développement du site vitrine.",
          status: "ACTIVE",
          clientId: client.id,
          managerId: adminUser.id,
          budget: 2500000,
          startDate: new Date(),
          members: {
            create: { userId: adminUser.id, role: "Chef de projet" },
          },
          tasks: {
            create: [
              { title: "Atelier de cadrage", status: "DONE", position: 0 },
              { title: "Maquettes UI", status: "IN_PROGRESS", position: 1 },
              { title: "Intégration", status: "TODO", position: 2 },
            ],
          },
          milestones: {
            create: [
              { title: "Validation maquettes", position: 0 },
              { title: "Mise en production", position: 1 },
            ],
          },
        },
      });
    }
  }

  const ledgerCount = await prisma.ledgerAccount.count();
  if (ledgerCount === 0) {
    await prisma.ledgerAccount.createMany({
      data: DEFAULT_LEDGER_ACCOUNTS.map((a) => ({
        code: a.code,
        name: a.name,
        type: a.type,
        description: a.description || null,
        isSystem: true,
      })),
    });
  }

  const cashCount = await prisma.cashAccount.count();
  if (cashCount === 0) {
    await prisma.cashAccount.createMany({
      data: DEFAULT_CASH_ACCOUNTS.map((c) => ({
        name: c.name,
        kind: c.kind,
      })),
    });
  }

  console.log("Seed OK");
  console.log("  Organisation :", org.name);
  console.log("  Admin        : admin@mega.local / Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
