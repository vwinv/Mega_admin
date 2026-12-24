import { NextResponse } from "next/server";
import { corsHeaders, verifyCareersApiKey } from "@/lib/careers-api";
import { serializePublicOffer } from "@/lib/careers-ingest";
import { prisma } from "@/lib/prisma";

export const instant = false;

function json(request: Request, body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: corsHeaders(request) });
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const auth = verifyCareersApiKey(request);
  if (!auth.ok) {
    return json(
      request,
      {
        error:
          auth.reason === "not_configured"
            ? "CAREERS_API_KEY non configurée côté Central."
            : "Non autorisé.",
      },
      auth.reason === "not_configured" ? 503 : 401,
    );
  }

  const { slug } = await params;
  const offer = await prisma.jobOffer.findUnique({ where: { slug } });
  if (!offer || offer.status !== "PUBLISHED") {
    return json(request, { error: "Offre introuvable." }, 404);
  }

  return json(request, { ok: true, offer: serializePublicOffer(offer) });
}
