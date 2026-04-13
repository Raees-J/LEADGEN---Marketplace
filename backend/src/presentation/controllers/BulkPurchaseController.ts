import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { BulkPurchaseService } from '../../application/services/BulkPurchaseService';

export class BulkPurchaseController {
  constructor(private bulkPurchaseService: BulkPurchaseService) {}

  previewBulkPurchase = async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = req.user!.id;
      const filters = req.body;

      const preview = await this.bulkPurchaseService.previewBulkPurchase(buyerId, filters);
      
      res.json(preview);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  executeBulkPurchase = async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = req.user!.id;
      const filters = req.body;

      const bulkPurchaseId = await this.bulkPurchaseService.executeBulkPurchase(buyerId, filters);
      
      res.json({
        bulkPurchaseId,
        status: 'PROCESSING',
        message: 'Bulk purchase is being processed. You will be notified when complete.'
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getBulkPurchaseStatus = async (req: AuthRequest, res: Response) => {
    try {
      const { bulkPurchaseId } = req.params;

      const bulkPurchase = await this.bulkPurchaseService.getBulkPurchaseStatus(bulkPurchaseId);
      
      res.json(bulkPurchase);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getBulkPurchaseHistory = async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = req.user!.id;

      const history = await this.bulkPurchaseService.getBulkPurchaseHistory(buyerId);
      
      res.json({ bulkPurchases: history });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getFilterOptions = async (req: AuthRequest, res: Response) => {
    try {
      const options = await this.bulkPurchaseService.getFilterOptions();
      
      res.json(options);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
