import { NextResponse } from "next/server";
import { z } from "zod";
import {
  corsHeaders,
  getCareersApiKey,
  verifyCareersApiKey,
} from "@/lib/careers-api";
import { ingestCareerApplication } from "@/lib/careers-ingest";

export const instant = false;

const ApplicationBody = z.object({
  offerId: z.string().trim().optional().nullable(),
  slug: z.string().trim().optional().nullable(),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().nullable(),
  position: z.string().trim().min(2).max(160).optional().nullable(),
  message: z.string().trim().max(5000).optional().nullable(),
  cvUrl: z.string().trim().url().max(500).optional().nullable(),
  linkedinUrl: z.string().trim().url().max(500).optional().nullable(),
  source: z.string().trim().max(80).optional().nullable(),
});

function json(request: Request, body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: corsHeaders(request),
  });
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request),
  });
}

/**
 * Ingestion candidatures depuis mega-sn.com
 * POST /api/public/careers/applications
 * Auth: Authorization: Bearer <CAREERS_API_KEY>  ou  X-Api-Key
 */
export async function POST(request: Request) {
  const auth = verifyCareersApiKey(request);
  if (!auth.ok) {
    if (auth.reason === "not_configured") {
      return json(
        request,
        { error: "CAREERS_API_KEY non configurée côté Central." },
        503,
      );
    }
    return json(request, { error: "Non autorisé." }, 401);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json(request, { error: "JSON invalide." }, 400);
  }

  const parsed = ApplicationBody.safeParse(payload);
  if (!parsed.success) {
    return json(
      request,
      {
        error: "Données invalides.",
        details: parsed.error.flatten().fieldErrors,
      },
      400,
    );
  }

  const data = parsed.data;
  if (!data.offerId && !data.slug && !data.position) {
    return json(
      request,
      { error: "Indiquez offerId, slug ou position." },
      400,
    );
  }

  const result = await ingestCareerApplication({
    offerId: data.offerId,
    slug: data.slug,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    position: data.position,
    message: data.message,
    cvUrl: data.cvUrl,
    linkedinUrl: data.linkedinUrl,
    source: data.source,
  });

  if ("error" in result) {
    return json(request, { error: result.error }, result.status);
  }

  return json(
    request,
    {
      ok: true,
      duplicate: "duplicate" in result ? result.duplicate : false,
      id: result.id,
      createdAt: "createdAt" in result ? result.createdAt : undefined,
      referrerId: result.referrerId || null,
      kind: "kind" in result ? result.kind : undefined,
      message: "message" in result ? result.message : undefined,
    },
    result.status,
  );
}

export async function GET(request: Request) {
  const configured = Boolean(getCareersApiKey());
  return json(request, {
    service: "mega-central-careers",
    configured,
    endpoints: {
      offers: "GET /api/public/careers/offers",
      offer: "GET /api/public/careers/offers/:slug",
      apply: "POST /api/public/careers/applications",
    },
  });
}
