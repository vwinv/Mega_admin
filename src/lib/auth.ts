import "server-only";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { AuthUser } from "@/lib/definitions";
import {
  getUserPermissionCodes,
  getUserRoleCodes,
} from "@/lib/permissions";
import { getSessionPayload } from "@/lib/session";

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSessionPayload();
  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user || user.status !== "ACTIVE") return null;

  const [roles, permissions] = await Promise.all([
    getUserRoleCodes(user.id),
    getUserPermissionCodes(user.id),
  ]);

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles,
    permissions,
  };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requirePermission(code: string): Promise<AuthUser> {
  const user = await requireUser();
  if (!user.permissions.includes(code)) {
    redirect("/dashboard?forbidden=1");
  }
  return user;
}
