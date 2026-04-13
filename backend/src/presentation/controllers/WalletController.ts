import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { WalletService } from '../../application/services/WalletService';

export class WalletController {
  constructor(private walletService: WalletService) {}

  getBalance = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const balance = await this.walletService.getBalance(userId);
      res.json({ balance });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  addCredits = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { amount } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json({ error: 'Invalid amount' });
      }

      await this.walletService.addCredits(userId, amount, undefined, 'Manual credit addition');
      const balance = await this.walletService.getBalance(userId);
      
      res.json({ balance, message: 'Credits added successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getTransactions = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const transactions = await this.walletService.getTransactions(userId);
      res.json({ transactions });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
