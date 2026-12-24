import { PrismaClient } from "@/generated/prisma";

/** Incrémenter à chaque évolution de schéma pour invalider le singleton HMR. */
const PRISMA_SCHEMA_REV = 5;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaSchemaRev?: number;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const existing = globalForPrisma.prisma;
const revOk = globalForPrisma.prismaSchemaRev === PRISMA_SCHEMA_REV;
export const prisma =
  existing && revOk ? existing : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaSchemaRev = PRISMA_SCHEMA_REV;
}
