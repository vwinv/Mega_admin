import "server-only";

/** Clé attendue : header `Authorization: Bearer …` ou `X-Api-Key`. */
export function getCareersApiKey() {
  return process.env.CAREERS_API_KEY?.trim() || "";
}

export function getCareersAllowedOrigins() {
  const raw = process.env.CAREERS_ALLOWED_ORIGINS?.trim();
  if (!raw || raw === "*") return ["*"];
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function verifyCareersApiKey(request: Request) {
  const expected = getCareersApiKey();
  if (!expected) return { ok: false as const, reason: "not_configured" };

  const headerKey = request.headers.get("x-api-key")?.trim();
  const auth = request.headers.get("authorization")?.trim();
  const bearer =
    auth?.toLowerCase().startsWith("bearer ")
      ? auth.slice(7).trim()
      : undefined;
  const provided = headerKey || bearer;
  if (!provided || provided !== expected) {
    return { ok: false as const, reason: "unauthorized" };
  }
  return { ok: true as const };
}

export function corsHeaders(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = getCareersAllowedOrigins();
  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-Api-Key",
    "Access-Control-Max-Age": "86400",
  });

  if (allowed.includes("*")) {
    headers.set("Access-Control-Allow-Origin", origin || "*");
    if (origin) headers.set("Vary", "Origin");
    return headers;
  }

  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  return headers;
}
