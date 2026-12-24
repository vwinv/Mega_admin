import "server-only";

import { prisma } from "@/lib/prisma";

export async function getUserPermissionCodes(userId: string): Promise<string[]> {
  const userRoles = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  const codes = new Set<string>();
  for (const ur of userRoles) {
    for (const rp of ur.role.permissions) {
      codes.add(rp.permission.code);
    }
  }
  return [...codes].sort();
}

export async function getUserRoleCodes(userId: string): Promise<string[]> {
  const userRoles = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true },
  });
  return userRoles.map((ur) => ur.role.code).sort();
}

export function hasPermission(
  permissions: string[],
  code: string,
): boolean {
  return permissions.includes(code);
}
