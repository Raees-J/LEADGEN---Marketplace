import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../../infrastructure/database/PrismaClient';
import { generateUUID } from '../../utils/uuid';

export class FeedbackController {
  submitFeedback = async (req: AuthRequest, res: Response) => {
    try {
      const { leadId, rating, comment, contactable, dataAccurate } = req.body;
      const buyerId = req.user!.id;

      const lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (!lead || lead.buyerId !== buyerId) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      const feedback = await prisma.leadFeedback.create({
        data: {
          id: generateUUID(),
          leadId,
          buyerId,
          rating,
          comment,
          contactable,
          dataAccurate
        }
      });

      res.status(201).json({ feedback });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getLeadFeedback = async (req: AuthRequest, res: Response) => {
    try {
      const { leadId } = req.params;

      const feedback = await prisma.leadFeedback.findMany({
        where: { leadId }
      });

      res.json({ feedback });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
