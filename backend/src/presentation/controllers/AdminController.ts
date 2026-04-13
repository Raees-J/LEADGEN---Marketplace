import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../../infrastructure/database/PrismaClient';
import { DisputeService } from '../../application/services/DisputeService';
import { AnalyticsService } from '../../application/services/AnalyticsService';

export class AdminController {
  constructor(
    private disputeService: DisputeService,
    private analyticsService: AnalyticsService
  ) {}

  getUsers = async (req: AuthRequest, res: Response) => {
    try {
      const { role, page = 1, limit = 50 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where = role ? { role: role as any } : {};
      
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          select: {
            id: true,
            email: true,
            role: true,
            firstName: true,
            lastName: true,
            isActive: true,
            createdAt: true
          }
        }),
        prisma.user.count({ where })
      ]);

      res.json({ users, total, page: Number(page), limit: Number(limit) });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  toggleUserStatus = async (req: AuthRequest, res: Response) => {
    try {
      const { userId } = req.params;
      const user = await prisma.user.findUnique({ where: { id: userId } });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { isActive: !user.isActive }
      });

      res.json({ message: `User ${user.isActive ? 'deactivated' : 'activated'}` });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getAllDisputes = async (req: AuthRequest, res: Response) => {
    try {
      const disputes = await prisma.dispute.findMany({
        include: {
          lead: true,
          raiser: { select: { id: true, email: true, firstName: true, lastName: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({ disputes });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  resolveDispute = async (req: AuthRequest, res: Response) => {
    try {
      const { disputeId } = req.params;
      const { resolution, refund } = req.body;
      const adminId = req.user!.id;

      const dispute = await this.disputeService.resolveDispute(disputeId, adminId, resolution, refund);
      
      res.json({ dispute, message: 'Dispute resolved' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getSystemStats = async (req: AuthRequest, res: Response) => {
    try {
      const stats = await this.analyticsService.getDashboardStats(req.user!.id, 'ADMIN');
      res.json(stats);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
