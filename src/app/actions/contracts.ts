"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import {
  buildContractReference,
  contractSigningUrl,
} from "@/lib/contracts";
import { createDepositInvoiceFromContract } from "@/lib/quote-workflow";
import { prisma } from "@/lib/prisma";

const ServiceContractSchema = z.object({
  clientId: z.string().min(1, "Sélectionnez un client."),
  referrerId: z.string().optional(),
  title: z.string().trim().min(3, "Titre requis."),
  partyName: z.string().trim().min(2, "Nom / dénomination requis."),
  partyLegalForm: z.string().trim().optional(),
  partyAddress: z.string().trim().optional(),
  partyRccm: z.string().trim().optional(),
  partyNinea: z.string().trim().optional(),
  partyCni: z.string().trim().optional(),
  partyRepresentative: z.string().trim().optional(),
  partyPhone: z.string().trim().optional(),
  partyEmail: z
    .string()
    .trim()
    .email("Email invalide.")
    .optional()
    .or(z.literal("")),
  objectDescription: z.string().trim().min(5, "Objet du contrat requis."),
  referenceDocs: z.string().trim().optional(),
  amount: z.string().trim().optional(),
  validationDays: z.string().trim().optional(),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export type ContractFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
    }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

function parseAmount(value?: string) {
  if (!value?.trim()) return null;
  const n = Number(String(value).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function parseDate(value?: string) {
  if (!value?.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseServiceForm(formData: FormData) {
  return ServiceContractSchema.safeParse({
    clientId: formData.get("clientId"),
    referrerId: formData.get("referrerId") || undefined,
    title: formData.get("title"),
    partyName: formData.get("partyName"),
    partyLegalForm: formData.get("partyLegalForm") || undefined,
    partyAddress: formData.get("partyAddress") || undefined,
    partyRccm: formData.get("partyRccm") || undefined,
    partyNinea: formData.get("partyNinea") || undefined,
    partyCni: formData.get("partyCni") || undefined,
    partyRepresentative: formData.get("partyRepresentative") || undefined,
    partyPhone: formData.get("partyPhone") || undefined,
    partyEmail: formData.get("partyEmail") || "",
    objectDescription: formData.get("objectDescription"),
    referenceDocs: formData.get("referenceDocs") || undefined,
    amount: formData.get("amount") || undefined,
    validationDays: formData.get("validationDays") || undefined,
    startDate: formData.get("startDate") || undefined,
    endDate: formData.get("endDate") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

async function toContractData(data: z.infer<typeof ServiceContractSchema>) {
  const validationDays = data.validationDays
    ? Number(data.validationDays)
    : null;
  const client = await prisma.client.findUnique({
    where: { id: data.clientId },
    select: { type: true },
  });
  const isIndividual = client?.type === "INDIVIDUAL";

  return {
    title: data.title,
    clientId: data.clientId,
    referrerId: emptyToNull(data.referrerId),
    partyName: data.partyName,
    partyLegalForm: isIndividual
      ? "Personne physique"
      : emptyToNull(data.partyLegalForm),
    partyAddress: emptyToNull(data.partyAddress),
    partyRccm: isIndividual ? null : emptyToNull(data.partyRccm),
    partyNinea: isIndividual ? null : emptyToNull(data.partyNinea),
    partyCni: isIndividual ? emptyToNull(data.partyCni) : null,
    partyRepresentative: isIndividual
      ? null
      : emptyToNull(data.partyRepresentative),
    partyPhone: emptyToNull(data.partyPhone),
    partyEmail: emptyToNull(data.partyEmail),
    objectDescription: data.objectDescription,
    referenceDocs: emptyToNull(data.referenceDocs),
    amount: parseAmount(data.amount),
    validationDays:
      validationDays && Number.isFinite(validationDays)
        ? validationDays
        : null,
    startDate: parseDate(data.startDate),
    endDate: parseDate(data.endDate),
    notes: emptyToNull(data.notes),
  };
}

async function nextContractReference() {
  const year = new Date().getFullYear();
  const prefix = `CTR-${year}-`;
  const last = await prisma.contract.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const seq = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return buildContractReference(Number.isFinite(seq) ? seq : 1, year);
}

export async function createServiceContract(
  _prev: ContractFormState,
  formData: FormData,
): Promise<ContractFormState> {
  const user = await requirePermission("contrats:creer");

  const parsed = parseServiceForm(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { message: "Client introuvable." };

  const referrerId = emptyToNull(data.referrerId);
  if (referrerId) {
    const referrer = await prisma.referrer.findUnique({ where: { id: referrerId } });
    if (!referrer) return { message: "Apporteur d'affaires introuvable." };
  }

  const reference = await nextContractReference();
  const { clientId, referrerId: _ref, ...partyFields } =
    await toContractData(data);
  const contract = await prisma.contract.create({
    data: {
      reference,
      type: "SERVICE",
      status: "DRAFT",
      signatureMethod: "NONE",
      signedAt: null,
      templateKey: "contrat_service",
      ...partyFields,
      client: { connect: { id: clientId } },
      ...(referrerId
        ? { referrer: { connect: { id: referrerId } } }
        : {}),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.created",
    resource: "contract",
    resourceId: contract.id,
    metadata: { reference: contract.reference, type: contract.type },
  });

  revalidatePath("/contrats");
  if (referrerId) revalidatePath(`/apporteurs/${referrerId}`);
  redirect(`/contrats/${contract.id}/edit`);
}

export async function updateServiceContract(
  contractId: string,
  _prev: ContractFormState,
  formData: FormData,
): Promise<ContractFormState> {
  const user = await requirePermission("contrats:modifier");

  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) return { message: "Contrat introuvable." };
  if (existing.status === "SIGNED") {
    return { message: "Un contrat signé ne peut plus être modifié." };
  }

  const parsed = parseServiceForm(formData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const data = parsed.data;
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { message: "Client introuvable." };

  const referrerId = emptyToNull(data.referrerId);
  if (referrerId) {
    const referrer = await prisma.referrer.findUnique({ where: { id: referrerId } });
    if (!referrer) return { message: "Apporteur d'affaires introuvable." };
  }

  const { clientId, referrerId: _ref, ...partyFields } =
    await toContractData(data);
  await prisma.contract.update({
    where: { id: contractId },
    data: {
      ...partyFields,
      client: { connect: { id: clientId } },
      referrer: referrerId
        ? { connect: { id: referrerId } }
        : { disconnect: true },
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.updated",
    resource: "contract",
    resourceId: contractId,
    metadata: { reference: existing.reference },
  });

  revalidatePath("/contrats");
  revalidatePath(`/contrats/${contractId}`);
  redirect(`/contrats/${contractId}/apercu`);
}

/** Valide le brouillon : le contrat final est accepté et prêt pour signature. */
export async function validateContract(contractId: string, _formData?: FormData) {
  const user = await requirePermission("contrats:modifier");
  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) redirect("/contrats");
  if (existing.status === "SIGNED") {
    redirect(`/contrats/${contractId}`);
  }

  await prisma.contract.update({
    where: { id: contractId },
    data: {
      status: "ACTIVE",
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.validated",
    resource: "contract",
    resourceId: contractId,
    metadata: { reference: existing.reference },
  });

  revalidatePath("/contrats");
  revalidatePath(`/contrats/${contractId}`);
  redirect(`/contrats/${contractId}?valide=1`);
}

/** Annule une signature (physique ou électronique) pour retomber en brouillon. */
export async function resetContractSignature(
  contractId: string,
  _formData?: FormData,
) {
  const user = await requirePermission("contrats:modifier");
  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) redirect("/contrats");

  await prisma.contract.update({
    where: { id: contractId },
    data: {
      status: "DRAFT",
      signatureMethod: "NONE",
      signedAt: null,
      clientSignedAt: null,
      clientSignerName: null,
      clientSignatureData: null,
      signingToken: null,
      signingTokenExpiresAt: null,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.signature.reset",
    resource: "contract",
    resourceId: contractId,
    metadata: { reference: existing.reference },
  });

  revalidatePath("/contrats");
  revalidatePath(`/contrats/${contractId}`);
  redirect(`/contrats/${contractId}`);
}

/** Notifie qu'une signature physique a été réalisée hors plateforme. */
export async function markContractPhysicallySigned(contractId: string) {
  const user = await requirePermission("contrats:modifier");
  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) redirect("/contrats");
  if (existing.status === "SIGNED") {
    redirect(`/contrats/${contractId}`);
  }

  await prisma.contract.update({
    where: { id: contractId },
    data: {
      status: "SIGNED",
      signatureMethod: "PHYSICAL",
      signedAt: new Date(),
      signingToken: null,
      signingTokenExpiresAt: null,
    },
  });

  const deposit = await createDepositInvoiceFromContract({
    contractId,
    actorId: user.id,
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.signed.physical",
    resource: "contract",
    resourceId: contractId,
    metadata: {
      reference: existing.reference,
      invoiceId: deposit?.invoiceId,
    },
  });

  revalidatePath("/contrats");
  revalidatePath("/facturation");
  revalidatePath(`/contrats/${contractId}`);
  if (deposit?.invoiceId) {
    redirect(`/facturation/factures/${deposit.invoiceId}`);
  }
  redirect(`/contrats/${contractId}`);
}

/** Crée (ou régénère) un lien de signature électronique pour le client. */
export async function createContractSigningLink(
  contractId: string,
  _formData?: FormData,
) {
  const user = await requirePermission("contrats:modifier");
  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) redirect("/contrats");
  if (existing.status === "SIGNED") {
    redirect(`/contrats/${contractId}`);
  }

  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30); // 30 jours

  await prisma.contract.update({
    where: { id: contractId },
    data: {
      signingToken: token,
      signingTokenExpiresAt: expiresAt,
      status: existing.status === "DRAFT" ? "ACTIVE" : existing.status,
      signatureMethod: "NONE",
      signedAt: null,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "contract.signing_link.created",
    resource: "contract",
    resourceId: contractId,
    metadata: {
      reference: existing.reference,
      url: contractSigningUrl(token),
    },
  });

  revalidatePath("/contrats");
  revalidatePath(`/contrats/${contractId}`);
  redirect(`/contrats/${contractId}?lien=1`);
}

const PublicSignSchema = z.object({
  token: z.string().min(10),
  signerName: z.string().trim().min(2, "Indiquez votre nom."),
  accept: z
    .string()
    .refine((value) => value === "on", "Vous devez accepter pour signer."),
  signatureData: z
    .string()
    .min(20, "Ajoutez votre signature (pad ou image).")
    .refine(
      (value) => value.startsWith("data:image/"),
      "Ajoutez votre signature (pad ou image).",
    ),
});

export type PublicSignState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

/** Signature électronique publique via le lien client. */
export async function signContractElectronically(
  _prev: PublicSignState,
  formData: FormData,
): Promise<PublicSignState> {
  const parsed = PublicSignSchema.safeParse({
    token: formData.get("token"),
    signerName: formData.get("signerName"),
    accept: formData.get("accept") || undefined,
    signatureData: formData.get("signatureData") || "",
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez les informations de signature.",
    };
  }

  const { token, signerName, signatureData } = parsed.data;
  const contract = await prisma.contract.findFirst({
    where: { signingToken: token },
  });

  if (!contract) {
    return { message: "Lien invalide ou expiré." };
  }
  if (contract.status === "SIGNED") {
    redirect(`/sign-contrat/${token}/merci`);
  }
  if (
    contract.signingTokenExpiresAt &&
    contract.signingTokenExpiresAt.getTime() < Date.now()
  ) {
    return { message: "Ce lien de signature a expiré." };
  }

  const now = new Date();
  await prisma.contract.update({
    where: { id: contract.id },
    data: {
      status: "SIGNED",
      signatureMethod: "ELECTRONIC",
      signedAt: now,
      clientSignedAt: now,
      clientSignerName: signerName,
      clientSignatureData: emptyToNull(signatureData),
      signingTokenExpiresAt: now,
    },
  });

  const deposit = await createDepositInvoiceFromContract({
    contractId: contract.id,
    actorId: null,
  });

  await writeAuditLog({
    actorId: null,
    action: "contract.signed.electronic",
    resource: "contract",
    resourceId: contract.id,
    metadata: {
      reference: contract.reference,
      signerName,
      invoiceId: deposit?.invoiceId,
    },
  });

  revalidatePath("/contrats");
  revalidatePath("/facturation");
  revalidatePath(`/contrats/${contract.id}`);
  redirect(`/sign-contrat/${token}/merci`);
}

export async function deleteContract(contractId: string) {
  const user = await requirePermission("contrats:supprimer");
  const existing = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!existing) redirect("/contrats");

  await prisma.contract.delete({ where: { id: contractId } });
  await writeAuditLog({
    actorId: user.id,
    action: "contract.deleted",
    resource: "contract",
    resourceId: contractId,
    metadata: { reference: existing.reference },
  });

  revalidatePath("/contrats");
  redirect("/contrats");
}
