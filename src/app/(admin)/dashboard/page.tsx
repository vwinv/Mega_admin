import Link from "next/link";
import { Header } from "@/components/admin/header";
import {
  MegaCard,
  cardTone,
  type MegaCardTone,
} from "@/components/ui/mega-card";
import { requirePermission } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";
import { formatMoney } from "@/lib/money";

export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const user = await requirePermission("dashboard:consulter");
  const params = await searchParams;
  const data = await getDashboardData();

  return (
    <>
      <Header
        title={
          <>
            Bonjour,{" "}
            <span className="text-[var(--accent)]">{user.firstName}.</span>
          </>
        }
        subtitle="Vue consolidée MEGA — DropOne, trésorerie, RH et messagerie."
      />

      <div className="space-y-8 px-6 pb-12 sm:px-8 lg:px-10">
        {params.forbidden ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Accès refusé pour cette ressource.
          </p>
        ) : null}

        {/* Solutions */}
        <section className="grid gap-4 lg:grid-cols-2">
          <article className="mega-grid-dark rounded-[2rem] border border-[var(--panel-border)] p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
                  DropOne
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  Chiffre d’affaires
                </h2>
                <p className="mt-1 text-xs text-white/45">
                  Abonnements (hors trial / hors CA)
                </p>
              </div>
              <span
                className={[
                  "rounded-full px-3 py-1 text-[10px] font-semibold tracking-wide uppercase",
                  data.dropone.available
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-white/10 text-white/50",
                ].join(" ")}
              >
                {data.dropone.available ? "Live" : "Hors ligne"}
              </span>
            </div>

            {data.dropone.available ? (
              <>
                <p className="mt-8 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  {formatMoney(data.dropone.caTotal, data.dropone.currency)}
                </p>
                <p className="mt-2 text-sm text-white/55">
                  CA total · {data.dropone.caTotalCount}{" "}
                  {data.dropone.caTotalCount > 1
                    ? "abonnements"
                    : "abonnement"}
                </p>
                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-xs tracking-wide text-white/40 uppercase">
                    CA en cours
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {formatMoney(data.dropone.caEnCours, data.dropone.currency)}
                  </p>
                  <p className="text-xs text-white/45">
                    ACTIVE + PAST_DUE · {data.dropone.caEnCoursCount}{" "}
                    {data.dropone.caEnCoursCount > 1
                      ? "abonnements"
                      : "abonnement"}
                  </p>
                </div>
              </>
            ) : (
              <p className="mt-8 text-sm text-white/55">
                Impossible de lire DropOne
                {data.dropone.error ? ` : ${data.dropone.error}` : "."}
              </p>
            )}
          </article>

          <article className="relative overflow-hidden rounded-[2rem] border border-dashed border-[var(--border)] bg-white/70 p-6 sm:p-7">
            <div className="pointer-events-none absolute inset-0 mega-grid opacity-60" />
            <div className="relative">
              <p className="text-xs font-semibold tracking-[0.2em] text-[var(--muted)] uppercase">
                Boutik
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                Revenus Boutik
              </h2>
              <div className="mt-8 flex min-h-[140px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)]/60">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-[var(--muted)]">—</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    Base de données non connectée
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Placeholder — URL à brancher plus tard
                  </p>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Trésorerie */}
        <section>
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
            Trésorerie générale
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <TreasuryStat
              label="Entrées"
              value={formatMoney(data.treasury.totalIn)}
              hint={`DropOne ${formatMoney(data.treasury.droponeIn)} · Central ${formatMoney(data.treasury.centralIn)}`}
              tone="in"
              cardTone={cardTone(0)}
            />
            <TreasuryStat
              label="Sorties"
              value={formatMoney(data.treasury.totalOut)}
              hint="Dépenses & décaissements Central"
              tone="out"
              cardTone={cardTone(1)}
            />
            <TreasuryStat
              label="Restant"
              value={formatMoney(data.treasury.remaining)}
              hint="Entrées − sorties"
              tone="rest"
              cardTone={cardTone(2)}
            />
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <MegaCard as="article" tone={cardTone(0)} className="p-5 sm:p-6">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.2em] uppercase">
              Décaissements invalidés
            </p>
            <h3 className="mt-2 text-lg font-bold">
              {data.invalidatedRequests.length}{" "}
              {data.invalidatedRequests.length > 1 ? "demandes" : "demande"}
            </h3>
            <ul className="mt-4 space-y-3">
              {data.invalidatedRequests.length === 0 ? (
                <li className="mega-card-muted text-sm">Aucune pour le moment.</li>
              ) : (
                data.invalidatedRequests.map((item) => (
                  <li
                    key={item.id}
                    className="mega-card-rule border-b pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mega-card-muted mt-0.5 text-xs">
                      {item.requester} · {formatMoney(item.amount, item.currency)}
                    </p>
                    {item.reason ? (
                      <p className="mt-1 text-xs opacity-90">{item.reason}</p>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </MegaCard>

          <MegaCard as="article" tone={cardTone(1)} className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mega-card-muted text-xs font-semibold tracking-[0.2em] uppercase">
                  Dernières candidatures
                </p>
                <h3 className="mt-2 text-lg font-bold">2 plus récentes</h3>
              </div>
              <Link
                href="/rh/candidatures"
                className="text-sm font-semibold text-[var(--accent)]"
              >
                RH
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {data.latestApplications.map((app) => (
                <li
                  key={app.id}
                  className="mega-card-rule border-b pb-3 last:border-0 last:pb-0"
                >
                  <Link
                    href={`/rh/candidatures/${app.id}`}
                    className="block hover:opacity-80"
                  >
                    <p className="text-sm font-semibold">{app.fullName}</p>
                    <p className="mega-card-muted mt-0.5 text-xs">
                      {app.position}
                    </p>
                    <p className="mega-card-muted mt-1 text-xs">
                      {app.email} ·{" "}
                      {app.createdAt.toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </MegaCard>

          <MegaCard as="article" tone={cardTone(2)} className="p-5 sm:p-6">
            <p className="mega-card-muted text-xs font-semibold tracking-[0.2em] uppercase">
              Mails non ouverts
            </p>
            <h3 className="mt-2 text-lg font-bold">
              {data.unreadEmails.length}{" "}
              {data.unreadEmails.length > 1 ? "non lus" : "non lu"}
            </h3>
            <ul className="mt-4 space-y-3">
              {data.unreadEmails.length === 0 ? (
                <li className="mega-card-muted text-sm">Boîte à jour.</li>
              ) : (
                data.unreadEmails.map((mail) => (
                  <li
                    key={mail.id}
                    className="mega-card-rule border-b pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold">{mail.subject}</p>
                    <p className="mega-card-muted mt-0.5 text-xs">
                      {mail.fromName || mail.fromEmail}
                    </p>
                    {mail.preview ? (
                      <p className="mega-card-muted mt-1 line-clamp-2 text-xs">
                        {mail.preview}
                      </p>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </MegaCard>
        </section>
      </div>
    </>
  );
}

function TreasuryStat({
  label,
  value,
  hint,
  tone,
  cardTone: card,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "in" | "out" | "rest";
  cardTone: MegaCardTone;
}) {
  const accent =
    tone === "in"
      ? "text-emerald-700"
      : tone === "out"
        ? "text-[var(--accent)]"
        : "text-[var(--ink)]";

  return (
    <MegaCard tone={card} className="px-5 py-5">
      <p className="mega-card-muted text-xs font-semibold tracking-[0.18em] uppercase">
        {label}
      </p>
      <p
        className={`mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl ${accent}`}
      >
        {value}
      </p>
      <p className="mega-card-muted mt-2 text-xs">{hint}</p>
    </MegaCard>
  );
}
