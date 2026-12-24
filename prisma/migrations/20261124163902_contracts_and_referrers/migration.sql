-- CreateTable
CREATE TABLE "Referrer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "legalName" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Sénégal',
    "taxId" TEXT,
    "commissionRate" REAL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Contract" (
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
    "templateKey" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Contract_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Contract_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "Referrer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Referrer_name_idx" ON "Referrer"("name");

-- CreateIndex
CREATE INDEX "Referrer_status_idx" ON "Referrer"("status");

-- CreateIndex
CREATE INDEX "Referrer_email_idx" ON "Referrer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Contract_reference_key" ON "Contract"("reference");

-- CreateIndex
CREATE INDEX "Contract_type_idx" ON "Contract"("type");

-- CreateIndex
CREATE INDEX "Contract_status_idx" ON "Contract"("status");

-- CreateIndex
CREATE INDEX "Contract_clientId_idx" ON "Contract"("clientId");

-- CreateIndex
CREATE INDEX "Contract_referrerId_idx" ON "Contract"("referrerId");

-- CreateIndex
CREATE INDEX "Contract_endDate_idx" ON "Contract"("endDate");

-- CreateIndex
CREATE INDEX "Contract_reference_idx" ON "Contract"("reference");
