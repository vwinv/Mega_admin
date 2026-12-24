import "server-only";

import { Client } from "pg";

export type DropOneRevenueStats = {
  available: boolean;
  currency: string;
  /** CA total abonnements (hors trial / hors CA) */
  caTotal: number;
  caTotalCount: number;
  /** CA en cours : ACTIVE + PAST_DUE */
  caEnCours: number;
  caEnCoursCount: number;
  error?: string;
};

/**
 * CA DropOne = somme des montants d'abonnements :
 * COALESCE(subscription.totalAmount, offerPrice.priceAmount)
 *
 * Inclus : offerPriceId renseigné, countsInRevenue ≠ false, status ≠ TRIAL
 * CA en cours : status IN (ACTIVE, PAST_DUE)
 */
const CA_FROM_SUBSCRIPTIONS_SQL = `
  SELECT
    COALESCE(SUM(ROUND(COALESCE(s."totalAmount", p."priceAmount"))), 0)::float AS ca_total,
    COUNT(*)::int AS count_total,
    COALESCE(SUM(ROUND(COALESCE(s."totalAmount", p."priceAmount"))) FILTER (
      WHERE s.status::text IN ('ACTIVE', 'PAST_DUE')
    ), 0)::float AS ca_en_cours,
    COUNT(*) FILTER (
      WHERE s.status::text IN ('ACTIVE', 'PAST_DUE')
    )::int AS count_en_cours
  FROM subscriptions s
  INNER JOIN premium_offer_prices p ON p.id = s."offerPriceId"
  WHERE s."offerPriceId" IS NOT NULL
    AND s.status::text <> 'TRIAL'
    AND (s."countsInRevenue" IS DISTINCT FROM false)
`;

function getDropOneUrl() {
  return (
    process.env.DATABASE_URL_Dropone ||
    process.env.DATABASE_URL_DROPONE ||
    process.env.DATABASE_URL_DROP_ONE ||
    ""
  );
}

export async function getDropOneRevenueStats(): Promise<DropOneRevenueStats> {
  const url = getDropOneUrl();
  if (!url) {
    return {
      available: false,
      currency: "FCFA",
      caTotal: 0,
      caTotalCount: 0,
      caEnCours: 0,
      caEnCoursCount: 0,
      error: "DATABASE_URL_Dropone manquant",
    };
  }

  const client = new Client({
    connectionString: url,
    ssl: url.includes("localhost") || url.includes("127.0.0.1")
      ? false
      : { rejectUnauthorized: false },
  });

  try {
    await client.connect();

    const result = await client.query<{
      ca_total: number;
      count_total: number;
      ca_en_cours: number;
      count_en_cours: number;
    }>(CA_FROM_SUBSCRIPTIONS_SQL);

    const row = result.rows[0];
    return {
      available: true,
      currency: "FCFA",
      caTotal: Number(row?.ca_total || 0),
      caTotalCount: Number(row?.count_total || 0),
      caEnCours: Number(row?.ca_en_cours || 0),
      caEnCoursCount: Number(row?.count_en_cours || 0),
    };
  } catch (error) {
    return {
      available: false,
      currency: "FCFA",
      caTotal: 0,
      caTotalCount: 0,
      caEnCours: 0,
      caEnCoursCount: 0,
      error: error instanceof Error ? error.message : "Erreur DropOne",
    };
  } finally {
    await client.end().catch(() => undefined);
  }
}
