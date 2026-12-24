export type NavModule = {
  href: string;
  label: string;
  description: string;
  permission?: string;
  status: "ready" | "soon";
};

/** Navigation admin alignée sur l’architecture fonctionnelle (docs/02). */
export const NAV_MODULES: NavModule[] = [
  {
    href: "/dashboard",
    label: "Tableau de bord",
    description: "Pilotage et indicateurs",
    permission: "dashboard:consulter",
    status: "ready",
  },
  {
    href: "/clients",
    label: "Clients",
    description: "Clients entreprise et personnes physiques",
    permission: "clients:consulter",
    status: "ready",
  },
  {
    href: "/apporteurs",
    label: "Apporteurs",
    description: "Apporteurs d'affaires",
    permission: "apporteurs:consulter",
    status: "ready",
  },
  {
    href: "/contrats",
    label: "Contrats",
    description: "Contrats et engagements",
    permission: "contrats:consulter",
    status: "ready",
  },
  {
    href: "/facturation",
    label: "Facturation",
    description: "Devis, factures, paiements",
    permission: "factures:consulter",
    status: "ready",
  },
  {
    href: "/finance",
    label: "Finance",
    description: "Comptabilité et trésorerie",
    permission: "finance:consulter",
    status: "ready",
  },
  {
    href: "/rh",
    label: "RH",
    description: "Collaborateurs et recrutement",
    permission: "rh:consulter",
    status: "ready",
  },
  {
    href: "/projets",
    label: "Projets",
    description: "Projets et planification",
    permission: "projets:consulter",
    status: "ready",
  },
  {
    href: "/documents",
    label: "Documents",
    description: "GED et signature",
    permission: "documents:consulter",
    status: "ready",
  },
  {
    href: "/achats",
    label: "Achats",
    description: "Fournisseurs et stocks",
    status: "soon",
  },
  {
    href: "/actifs",
    label: "Actifs IT",
    description: "Équipements informatiques",
    status: "soon",
  },
  {
    href: "/support",
    label: "Support",
    description: "Tickets et maintenance",
    status: "soon",
  },
  {
    href: "/solutions",
    label: "Solutions MEGA",
    description: "Apps connectées",
    permission: "solutions:consulter",
    status: "soon",
  },
  {
    href: "/juridique",
    label: "Juridique",
    description: "Admin et juridique",
    status: "soon",
  },
  {
    href: "/abonnements",
    label: "Abonnements",
    description: "Charges récurrentes",
    status: "soon",
  },
  {
    href: "/admin/users",
    label: "Utilisateurs",
    description: "Comptes et permissions",
    permission: "users:consulter",
    status: "ready",
  },
  {
    href: "/admin/audit",
    label: "Audit",
    description: "Journaux d’opérations",
    permission: "audit:consulter",
    status: "ready",
  },
];
