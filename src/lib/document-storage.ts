import "server-only";

import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";
import { sanitizeFileName } from "@/lib/documents";

const ROOT = path.join(process.cwd(), "storage", "documents");

export function gedStorageRoot() {
  return ROOT;
}

export async function saveGedFile(opts: {
  documentId: string;
  version: number;
  fileName: string;
  bytes: Buffer;
}) {
  const dir = path.join(ROOT, opts.documentId);
  await mkdir(dir, { recursive: true });
  const safe = sanitizeFileName(opts.fileName);
  const relative = path.join(opts.documentId, `v${opts.version}-${safe}`);
  const absolute = path.join(ROOT, relative);
  await writeFile(absolute, opts.bytes);
  return relative.replaceAll("\\", "/");
}

export function resolveGedPath(storagePath: string) {
  const absolute = path.resolve(ROOT, storagePath);
  if (!absolute.startsWith(path.resolve(ROOT))) {
    throw new Error("Chemin de stockage invalide.");
  }
  return absolute;
}

export async function readGedFile(storagePath: string) {
  return readFile(resolveGedPath(storagePath));
}

export async function deleteGedFile(storagePath: string) {
  try {
    await unlink(resolveGedPath(storagePath));
  } catch {
    // fichier déjà absent
  }
}
