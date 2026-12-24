import "server-only";

import { getDropOneRevenueStats } from "@/lib/dropone";
import { prisma } from "@/lib/prisma";

export async function getDashboardData() {
  const [
    dropone,
    treasuryIn,
    treasuryOut,
    invalidatedRequests,
    latestApplications,
    unreadEmails,
  ] = await Promise.all([
    getDropOneRevenueStats(),
    prisma.treasuryMovement.aggregate({
      where: { direction: "IN" },
      _sum: { amount: true },
    }),
    prisma.treasuryMovement.aggregate({
      where: { direction: "OUT" },
      _sum: { amount: true },
    }),
    prisma.disbursementRequest.findMany({
      where: { status: "INVALIDATED" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.jobApplication.findMany({
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
    prisma.inboundEmail.findMany({
      where: { openedAt: null },
      orderBy: { receivedAt: "desc" },
      take: 5,
    }),
  ]);

  const centralIn = treasuryIn._sum.amount ?? 0;
  const centralOut = treasuryOut._sum.amount ?? 0;
  const droponeIn = dropone.available ? dropone.caTotal : 0;

  const totalIn = centralIn + droponeIn;
  const totalOut = centralOut;
  const remaining = totalIn - totalOut;

  return {
    dropone,
    boutique: {
      available: false,
      label: "Boutik",
    },
    treasury: {
      currency: "FCFA",
      totalIn,
      totalOut,
      remaining,
      centralIn,
      droponeIn,
    },
    invalidatedRequests,
    latestApplications,
    unreadEmails,
  };
}
