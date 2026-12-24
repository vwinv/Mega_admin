import { Header } from "@/components/admin/header";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AuditPage() {
  await requirePermission("audit:consulter");

  const logs = await prisma.auditLog.findMany({
    take: 50,
    orderBy: { createdAt: "desc" },
    include: { actor: true },
  });

  return (
    <>
      <Header
        title="Journal d’audit"
        subtitle="50 derniers événements enregistrés."
      />
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Acteur</th>
                <th className="px-4 py-3 font-medium">Ressource</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-[var(--muted)]">
                    {log.createdAt.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 font-medium">{log.action}</td>
                  <td className="px-4 py-3">
                    {log.actor
                      ? `${log.actor.firstName} ${log.actor.lastName}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {[log.resource, log.resourceId].filter(Boolean).join(" · ") ||
                      "—"}
                  </td>
                </tr>
              ))}
              {logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-[var(--muted)]"
                  >
                    Aucun événement pour le moment.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
