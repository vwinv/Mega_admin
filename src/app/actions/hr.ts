"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type HrFormState =
  | { errors?: Record<string, string[] | undefined>; message?: string }
  | undefined;

const StatusSchema = z.object({
  status: z.enum([
    "NEW",
    "REVIEWING",
    "INTERVIEW",
    "OFFER",
    "HIRED",
    "REJECTED",
    "ARCHIVED",
  ]),
  notes: z.string().optional(),
});

export async function updateJobApplication(
  applicationId: string,
  _prev: HrFormState,
  formData: FormData,
): Promise<HrFormState> {
  const user = await requirePermission("rh:modifier");

  const parsed = StatusSchema.safeParse({
    status: formData.get("status"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Vérifiez le formulaire.",
    };
  }

  const existing = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
  });
  if (!existing) redirect("/rh/candidatures");

  const notes = parsed.data.notes?.trim();
  await prisma.jobApplication.update({
    where: { id: applicationId },
    data: {
      status: parsed.data.status,
      notes: notes === undefined ? existing.notes : notes || null,
    },
  });

  if (parsed.data.status === "HIRED" && existing.referrerId) {
    await prisma.referrer.update({
      where: { id: existing.referrerId },
      data: { status: "ACTIVE" },
    });
    revalidatePath("/apporteurs");
    revalidatePath(`/apporteurs/${existing.referrerId}`);
  }

  await writeAuditLog({
    actorId: user.id,
    action: "job_application.updated",
    resource: "job_application",
    resourceId: applicationId,
    metadata: {
      status: parsed.data.status,
      from: existing.status,
    },
  });

  revalidatePath("/rh");
  revalidatePath("/rh/candidatures");
  revalidatePath(`/rh/candidatures/${applicationId}`);
  revalidatePath("/dashboard");
  redirect(`/rh/candidatures/${applicationId}`);
}
