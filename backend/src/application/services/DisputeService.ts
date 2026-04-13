import { generateUUID } from '../../utils/uuid';
import prisma from '../../infrastructure/database/PrismaClient';
import { logger } from '../../infrastructure/monitoring/Logger';

export interface DisputeData {
  leadId: string;
  raisedBy: string;
  reason: string;
}

export class DisputeService {
  async createDispute(data: DisputeData): Promise<any> {
    const lead = await prisma.lead.findUnique({ where: { id: data.leadId } });
    if (!lead) throw new Error('Lead not found');
    if (lead.status !== 'SOLD') throw new Error('Can only dispute sold leads');

    const dispute = await prisma.dispute.create({
      data: {
        id: generateUUID(),
        leadId: data.leadId,
        raisedBy: data.raisedBy,
        reason: data.reason,
        status: 'open'
      }
    });

    await prisma.lead.update({
      where: { id: data.leadId },
      data: { status: 'DISPUTED' }
    });

    logger.info('Dispute created', { disputeId: dispute.id, leadId: data.leadId });
    return dispute;
  }

  async resolveDispute(disputeId: string, resolvedBy: string, resolution: string, refund: boolean): Promise<any> {
    const dispute = await prisma.dispute.findUnique({ where: { id: disputeId }, include: { lead: true } });
    if (!dispute) throw new Error('Dispute not found');

    await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status: 'resolved',
        resolution,
        resolvedBy,
        resolvedAt: new Date()
      }
    });

    if (refund && dispute.lead.buyerId) {
      const WalletService = (await import('./WalletService')).WalletService;
      const walletRepo = (await import('../../infrastructure/repositories/WalletRepository')).WalletRepository;
      const walletService = new WalletService(new walletRepo());
      
      const refundAmount = Number(dispute.lead.priceFrozen || 0);
      await walletService.addCredits(dispute.lead.buyerId, refundAmount, dispute.leadId, 'Dispute refund');
    }

    await prisma.lead.update({
      where: { id: dispute.leadId },
      data: { status: 'CLOSED' }
    });

    return dispute;
  }

  async getDisputesByUser(userId: string): Promise<any[]> {
    return prisma.dispute.findMany({
      where: { raisedBy: userId },
      include: { lead: true },
      orderBy: { createdAt: 'desc' }
    });
  }
}
