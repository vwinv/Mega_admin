"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit";
import {
  LoginFormSchema,
  type LoginFormState,
} from "@/lib/definitions";
import {
  getUserPermissionCodes,
  getUserRoleCodes,
} from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession, getSessionPayload } from "@/lib/session";

export async function login(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const validated = LoginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: "Vérifiez les champs du formulaire.",
    };
  }

  const { email, password } = validated.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash || user.status !== "ACTIVE") {
    await writeAuditLog({
      action: "auth.login_failed",
      resource: "user",
      metadata: { email },
    });
    return { message: "Identifiants incorrects." };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await writeAuditLog({
      actorId: user.id,
      action: "auth.login_failed",
      resource: "user",
      resourceId: user.id,
    });
    return { message: "Identifiants incorrects." };
  }

  const [roles] = await Promise.all([
    getUserRoleCodes(user.id),
    getUserPermissionCodes(user.id),
  ]);

  await createSession({
    userId: user.id,
    email: user.email,
    roles,
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "auth.login_success",
    resource: "user",
    resourceId: user.id,
  });

  redirect("/dashboard");
}

export async function logout() {
  const session = await getSessionPayload();
  if (session?.userId) {
    await writeAuditLog({
      actorId: session.userId,
      action: "auth.logout",
      resource: "user",
      resourceId: session.userId,
    });
  }
  await deleteSession();
  redirect("/login");
}
