-- CreateTable
CREATE TABLE "BulkPurchase" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "totalLeads" INTEGER NOT NULL,
    "totalAmount" DECIMAL(10,2) NOT NULL,
    "discountPercent" DECIMAL(5,2) NOT NULL,
    "discountAmount" DECIMAL(10,2) NOT NULL,
    "finalAmount" DECIMAL(10,2) NOT NULL,
    "filters" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "processedLeads" INTEGER NOT NULL DEFAULT 0,
    "failedLeads" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "BulkPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BulkPurchaseLead" (
    "id" TEXT NOT NULL,
    "bulkPurchaseId" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BulkPurchaseLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DuplicateCheck" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "phoneNumberHash" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "leadId" TEXT,
    "dealershipName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DuplicateCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentViolation" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "leadId" TEXT,
    "phoneNumber" TEXT,
    "penaltyApplied" BOOLEAN NOT NULL DEFAULT false,
    "penaltyPoints" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentViolation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BulkPurchase_buyerId_idx" ON "BulkPurchase"("buyerId");

-- CreateIndex
CREATE INDEX "BulkPurchase_status_idx" ON "BulkPurchase"("status");

-- CreateIndex
CREATE INDEX "BulkPurchase_createdAt_idx" ON "BulkPurchase"("createdAt");

-- CreateIndex
CREATE INDEX "BulkPurchaseLead_bulkPurchaseId_idx" ON "BulkPurchaseLead"("bulkPurchaseId");

-- CreateIndex
CREATE INDEX "BulkPurchaseLead_leadId_idx" ON "BulkPurchaseLead"("leadId");

-- CreateIndex
CREATE INDEX "BulkPurchaseLead_status_idx" ON "BulkPurchaseLead"("status");

-- CreateIndex
CREATE INDEX "DuplicateCheck_phoneNumberHash_idx" ON "DuplicateCheck"("phoneNumberHash");

-- CreateIndex
CREATE INDEX "DuplicateCheck_phoneNumber_idx" ON "DuplicateCheck"("phoneNumber");

-- CreateIndex
CREATE INDEX "DuplicateCheck_agentId_idx" ON "DuplicateCheck"("agentId");

-- CreateIndex
CREATE INDEX "DuplicateCheck_status_expiresAt_idx" ON "DuplicateCheck"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "DuplicateCheck_phoneNumber_dealershipName_idx" ON "DuplicateCheck"("phoneNumber", "dealershipName");

-- CreateIndex
CREATE INDEX "AgentViolation_agentId_idx" ON "AgentViolation"("agentId");

-- CreateIndex
CREATE INDEX "AgentViolation_type_idx" ON "AgentViolation"("type");

-- CreateIndex
CREATE INDEX "AgentViolation_severity_idx" ON "AgentViolation"("severity");

-- CreateIndex
CREATE INDEX "AgentViolation_createdAt_idx" ON "AgentViolation"("createdAt");

-- CreateIndex
CREATE INDEX "Lead_province_idx" ON "Lead"("province");

-- CreateIndex
CREATE INDEX "Lead_city_idx" ON "Lead"("city");

-- AddForeignKey
ALTER TABLE "BulkPurchase" ADD CONSTRAINT "BulkPurchase_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkPurchaseLead" ADD CONSTRAINT "BulkPurchaseLead_bulkPurchaseId_fkey" FOREIGN KEY ("bulkPurchaseId") REFERENCES "BulkPurchase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkPurchaseLead" ADD CONSTRAINT "BulkPurchaseLead_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
