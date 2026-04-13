import prisma from '../database/PrismaClient';

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'CREDIT' | 'DEBIT' | 'REFUND' | 'COMMISSION';
  amount: number;
  balanceAfter: number;
  reference?: string;
  leadId?: string;
  description?: string;
}

export class WalletRepository {
  async getBalance(userId: string): Promise<number> {
    const latest = await prisma.walletTransaction.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return latest ? Number(latest.balanceAfter) : 0;
  }

  async addTransaction(tx: Omit<WalletTransaction, 'id'>): Promise<void> {
    await prisma.walletTransaction.create({
      data: {
        userId: tx.userId,
        type: tx.type,
        amount: tx.amount,
        balanceAfter: tx.balanceAfter,
        reference: tx.reference,
        leadId: tx.leadId,
        description: tx.description
      }
    });
  }

  async getTransactions(userId: string, limit: number = 50): Promise<WalletTransaction[]> {
    const data = await prisma.walletTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
    
    return data.map(d => ({
      id: d.id,
      userId: d.userId,
      type: d.type as any,
      amount: Number(d.amount),
      balanceAfter: Number(d.balanceAfter),
      reference: d.reference || undefined,
      leadId: d.leadId || undefined,
      description: d.description || undefined
    }));
  }
}
