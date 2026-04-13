import prisma from '../../infrastructure/database/PrismaClient';

export class AnalyticsService {
  async getDashboardStats(userId: string, role: string): Promise<any> {
    if (role === 'AGENT') {
      return this.getAgentStats(userId);
    } else if (role === 'BUYER') {
      return this.getBuyerStats(userId);
    } else if (role === 'ADMIN') {
      return this.getAdminStats();
    }
    return {};
  }

  private async getAgentStats(agentId: string): Promise<any> {
    const [totalLeads, verifiedLeads, soldLeads, pendingLeads, earnings] = await Promise.all([
      prisma.lead.count({ where: { agentId } }),
      prisma.lead.count({ where: { agentId, status: { in: ['VERIFIED', 'AVAILABLE', 'SOLD'] } } }),
      prisma.lead.count({ where: { agentId, status: 'SOLD' } }),
      prisma.lead.count({ where: { agentId, status: { in: ['SUBMITTED', 'PENDING_VERIFICATION'] } } }),
      prisma.walletTransaction.aggregate({
        where: { userId: agentId, type: 'CREDIT' },
        _sum: { amount: true }
      })
    ]);

    const agentScore = await prisma.agentScore.findUnique({ where: { agentId } });

    return {
      totalLeads,
      verifiedLeads,
      soldLeads,
      pendingLeads,
      totalEarnings: Number(earnings._sum.amount || 0),
      verificationRate: agentScore?.verificationRate || 0,
      conversionRate: agentScore?.conversionRate || 0,
      score: agentScore?.score || 0,
      tier: agentScore?.tier || 'NEW'
    };
  }

  private async getBuyerStats(buyerId: string): Promise<any> {
    const [totalPurchases, totalSpent, activeLeads] = await Promise.all([
      prisma.lead.count({ where: { buyerId } }),
      prisma.walletTransaction.aggregate({
        where: { userId: buyerId, type: 'DEBIT' },
        _sum: { amount: true }
      }),
      prisma.lead.count({ where: { buyerId, status: 'SOLD' } })
    ]);

    const buyerScore = await prisma.buyerScore.findUnique({ where: { buyerId } });

    return {
      totalPurchases,
      totalSpent: Number(totalSpent._sum.amount || 0),
      activeLeads,
      averageRating: buyerScore?.averageRating || 0,
      score: buyerScore?.score || 0,
      tier: buyerScore?.tier || 'STANDARD'
    };
  }

  private async getAdminStats(): Promise<any> {
    const [totalUsers, totalLeads, totalRevenue, activeDisputes] = await Promise.all([
      prisma.user.count(),
      prisma.lead.count(),
      prisma.walletTransaction.aggregate({
        where: { type: 'DEBIT' },
        _sum: { amount: true }
      }),
      prisma.dispute.count({ where: { status: 'open' } })
    ]);

    const [agents, buyers] = await Promise.all([
      prisma.user.count({ where: { role: 'AGENT' } }),
      prisma.user.count({ where: { role: 'BUYER' } })
    ]);

    return {
      totalUsers,
      agents,
      buyers,
      totalLeads,
      totalRevenue: Number(totalRevenue._sum.amount || 0) * 0.15,
      activeDisputes
    };
  }
}
