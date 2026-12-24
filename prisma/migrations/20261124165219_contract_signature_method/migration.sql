-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Contract" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "clientId" TEXT,
    "referrerId" TEXT,
    "partyName" TEXT,
    "partyLegalForm" TEXT,
    "partyAddress" TEXT,
    "partyRccm" TEXT,
    "partyNinea" TEXT,
    "partyRepresentative" TEXT,
    "partyPhone" TEXT,
    "partyEmail" TEXT,
    "objectDescription" TEXT,
    "referenceDocs" TEXT,
    "amount" REAL,
    "currency" TEXT NOT NULL DEFAULT 'XOF',
    "validationDays" INTEGER,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "signedAt" DATETIME,
    "signatureMethod" TEXT NOT NULL DEFAULT 'NONE',
    "templateKey" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Contract_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Contract_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "Referrer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Contract" ("amount", "clientId", "createdAt", "currency", "endDate", "id", "notes", "objectDescription", "partyAddress", "partyEmail", "partyLegalForm", "partyName", "partyNinea", "partyPhone", "partyRccm", "partyRepresentative", "reference", "referenceDocs", "referrerId", "signedAt", "startDate", "status", "templateKey", "title", "type", "updatedAt", "validationDays") SELECT "amount", "clientId", "createdAt", "currency", "endDate", "id", "notes", "objectDescription", "partyAddress", "partyEmail", "partyLegalForm", "partyName", "partyNinea", "partyPhone", "partyRccm", "partyRepresentative", "reference", "referenceDocs", "referrerId", "signedAt", "startDate", "status", "templateKey", "title", "type", "updatedAt", "validationDays" FROM "Contract";
DROP TABLE "Contract";
ALTER TABLE "new_Contract" RENAME TO "Contract";
CREATE UNIQUE INDEX "Contract_reference_key" ON "Contract"("reference");
CREATE INDEX "Contract_type_idx" ON "Contract"("type");
CREATE INDEX "Contract_status_idx" ON "Contract"("status");
CREATE INDEX "Contract_clientId_idx" ON "Contract"("clientId");
CREATE INDEX "Contract_referrerId_idx" ON "Contract"("referrerId");
CREATE INDEX "Contract_endDate_idx" ON "Contract"("endDate");
CREATE INDEX "Contract_reference_idx" ON "Contract"("reference");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
