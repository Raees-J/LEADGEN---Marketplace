-- AlterTable
ALTER TABLE "WalletTransaction" ADD COLUMN     "metadata" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'COMPLETED';

-- CreateIndex
CREATE INDEX "WalletTransaction_status_idx" ON "WalletTransaction"("status");
