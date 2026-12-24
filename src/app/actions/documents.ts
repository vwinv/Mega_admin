"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { deleteGedFile, saveGedFile } from "@/lib/document-storage";
import { GED_ALLOWED_MIME, GED_MAX_BYTES } from "@/lib/documents";
import { prisma } from "@/lib/prisma";

export type DocumentFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

function emptyToNull(value?: string) {
  const v = value?.trim();
  return v ? v : null;
}

async function readUpload(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Ajoutez un fichier." };
  }
  if (file.size > GED_MAX_BYTES) {
    return { error: "Fichier trop volumineux (max. 15 Mo)." };
  }
  const mime = file.type || "application/octet-stream";
  if (!GED_ALLOWED_MIME.has(mime)) {
    return {
      error: "Type non autorisé (PDF, images, Word, Excel).",
    };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  return {
    fileName: file.name,
    mimeType: mime,
    sizeBytes: file.size,
    bytes,
  };
}

const MetaSchema = z.object({
  title: z.string().trim().min(2, "Titre requis."),
  category: z.enum([
    "CONTRACT",
    "QUOTE",
    "INVOICE",
    "HR",
    "LEGAL",
    "FINANCE",
    "OTHER",
  ]),
  description: z.string().optional(),
  tags: z.string().optional(),
  clientId: z.string().optional(),
  contractId: z.string().optional(),
});

export async function createGedDocument(
  _prev: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const user = await requirePermission("documents:creer");
  const parsed = MetaSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category") || "OTHER",
    description: formData.get("description") || undefined,
    tags: formData.get("tags") || undefined,
    clientId: formData.get("clientId") || undefined,
    contractId: formData.get("contractId") || undefined,
  });
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le document.",
    };
  }

  const upload = await readUpload(formData);
  if ("error" in upload) return { message: upload.error };

  const data = parsed.data;
  const document = await prisma.gedDocument.create({
    data: {
      title: data.title,
      category: data.category,
      description: emptyToNull(data.description),
      tags: emptyToNull(data.tags),
      clientId: emptyToNull(data.clientId),
      contractId: emptyToNull(data.contractId),
      createdById: user.id,
    },
  });

  const storagePath = await saveGedFile({
    documentId: document.id,
    version: 1,
    fileName: upload.fileName,
    bytes: upload.bytes,
  });

  await prisma.gedVersion.create({
    data: {
      documentId: document.id,
      version: 1,
      fileName: upload.fileName,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes,
      storagePath,
      uploadedById: user.id,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "ged.document.created",
    resource: "ged_document",
    resourceId: document.id,
    metadata: { title: document.title, fileName: upload.fileName },
  });

  revalidatePath("/documents");
  redirect(`/documents/${document.id}`);
}

export async function addGedVersion(
  documentId: string,
  _prev: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const user = await requirePermission("documents:modifier");
  const document = await prisma.gedDocument.findUnique({
    where: { id: documentId },
    include: { versions: { orderBy: { version: "desc" }, take: 1 } },
  });
  if (!document) redirect("/documents");

  const upload = await readUpload(formData);
  if ("error" in upload) return { message: upload.error };

  const nextVersion = (document.versions[0]?.version || 0) + 1;
  const storagePath = await saveGedFile({
    documentId,
    version: nextVersion,
    fileName: upload.fileName,
    bytes: upload.bytes,
  });

  await prisma.gedVersion.create({
    data: {
      documentId,
      version: nextVersion,
      fileName: upload.fileName,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes,
      storagePath,
      uploadedById: user.id,
    },
  });

  await prisma.gedDocument.update({
    where: { id: documentId },
    data: { updatedAt: new Date() },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "ged.version.created",
    resource: "ged_document",
    resourceId: documentId,
    metadata: { version: nextVersion, fileName: upload.fileName },
  });

  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
  redirect(`/documents/${documentId}`);
}

export async function updateGedDocument(
  documentId: string,
  _prev: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const user = await requirePermission("documents:modifier");
  const parsed = MetaSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category") || "OTHER",
    description: formData.get("description") || undefined,
    tags: formData.get("tags") || undefined,
    clientId: formData.get("clientId") || undefined,
    contractId: formData.get("contractId") || undefined,
  });
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le document.",
    };
  }

  const statusRaw = String(formData.get("status") || "ACTIVE");
  const status = statusRaw === "ARCHIVED" ? "ARCHIVED" : "ACTIVE";
  const data = parsed.data;

  await prisma.gedDocument.update({
    where: { id: documentId },
    data: {
      title: data.title,
      category: data.category,
      status,
      description: emptyToNull(data.description),
      tags: emptyToNull(data.tags),
      clientId: emptyToNull(data.clientId),
      contractId: emptyToNull(data.contractId),
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "ged.document.updated",
    resource: "ged_document",
    resourceId: documentId,
    metadata: { title: data.title, status },
  });

  revalidatePath("/documents");
  revalidatePath(`/documents/${documentId}`);
  redirect(`/documents/${documentId}`);
}

export async function deleteGedDocument(documentId: string) {
  const user = await requirePermission("documents:supprimer");
  const document = await prisma.gedDocument.findUnique({
    where: { id: documentId },
    include: { versions: true },
  });
  if (!document) redirect("/documents");

  for (const version of document.versions) {
    await deleteGedFile(version.storagePath);
  }
  await prisma.gedDocument.delete({ where: { id: documentId } });

  await writeAuditLog({
    actorId: user.id,
    action: "ged.document.deleted",
    resource: "ged_document",
    resourceId: documentId,
    metadata: { title: document.title },
  });

  revalidatePath("/documents");
  redirect("/documents");
}
