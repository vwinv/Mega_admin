import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { readGedFile } from "@/lib/document-storage";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requirePermission("documents:consulter");
  const { id } = await params;
  const url = new URL(request.url);
  const versionParam = url.searchParams.get("v");
  const download = url.searchParams.get("download") === "1";

  const document = await prisma.gedDocument.findUnique({
    where: { id },
    include: {
      versions: { orderBy: { version: "desc" } },
    },
  });
  if (!document || document.versions.length === 0) {
    return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  }

  const version = versionParam
    ? document.versions.find((v) => String(v.version) === versionParam)
    : document.versions[0];
  if (!version) {
    return NextResponse.json({ error: "Version introuvable." }, { status: 404 });
  }

  try {
    const bytes = await readGedFile(version.storagePath);
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": version.mimeType,
        "Content-Length": String(version.sizeBytes),
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${version.fileName.replace(/"/g, "")}"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch {
    return NextResponse.json({ error: "Fichier absent." }, { status: 404 });
  }
}
