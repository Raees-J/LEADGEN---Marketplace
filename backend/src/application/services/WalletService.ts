import { WalletRepository } from '../../infrastructure/repositories/WalletRepository';

export class WalletService {
  constructor(private walletRepo: WalletRepository) {}

  async getBalance(userId: string): Promise<number> {
    return this.walletRepo.getBalance(userId);
  }

  async addCredits(userId: string, amount: number, leadId?: string, description?: string): Promise<void> {
    const currentBalance = await this.getBalance(userId);
    const newBalance = currentBalance + amount;

    await this.walletRepo.addTransaction({
      userId,
      type: 'CREDIT',
      amount,
      balanceAfter: newBalance,
      leadId,
      description
    });
  }

  async deductCredits(userId: string, amount: number, leadId?: string, description?: string): Promise<void> {
    const currentBalance = await this.getBalance(userId);
    
    if (currentBalance < amount) {
      throw new Error('Insufficient credits');
    }

    const newBalance = currentBalance - amount;

    await this.walletRepo.addTransaction({
      userId,
      type: 'DEBIT',
      amount,
      balanceAfter: newBalance,
      leadId,
      description
    });
  }

  async getTransactions(userId: string): Promise<any[]> {
    return this.walletRepo.getTransactions(userId);
  }
}
