import { generateUUID } from '../../utils/uuid';
import prisma from '../../infrastructure/database/PrismaClient';
import { WalletService } from './WalletService';
import { NotificationService } from './NotificationService';
import { logger } from '../../infrastructure/monitoring/Logger';

export interface BulkPurchaseFilters {
  minScore?: number;
  maxPrice?: number;
  provinces?: string[];
  cities?: string[];
  dealerships?: string[];
  vehicleInterest?: boolean;
  minIncome?: number;
  maxIncome?: number;
  minCreditScore?: number;
  employmentStatus?: string[];
  submittedWithin?: number; // days
  limit?: number;
}

export interface BulkPurchasePreview {
  matchingLeads: number;
  totalPrice: number;
  discount: {
    percent: number;
    amount: number;
  };
  finalPrice: number;
  leads: any[];
}

export class BulkPurchaseService {
  constructor(
    private walletService: WalletService,
    private notificationService: NotificationService
  ) {}

  /**
   * Calculate volume discount based on number of leads
   */
  private calculateDiscount(leadCount: number): number {
    if (leadCount >= 100) return 25;
    if (leadCount >= 50) return 20;
    if (leadCount >= 25) return 15;
    if (leadCount >= 10) return 10;
    if (leadCount >= 5) return 5;
    return 0;
  }

  /**
   * Build Prisma where clause from filters
   */
  private buildWhereClause(filters: BulkPurchaseFilters): any {
    const where: any = {
      status: 'AVAILABLE',
      buyerId: null,
    };

    if (filters.minScore) {
      where.completenessScore = { gte: filters.minScore };
    }

    if (filters.maxPrice) {
      where.priceFrozen = { lte: filters.maxPrice };
    }

    if (filters.provinces && filters.provinces.length > 0) {
      where.province = { in: filters.provinces };
    }

    if (filters.cities && filters.cities.length > 0) {
      where.city = { in: filters.cities };
    }

    if (filters.dealerships && filters.dealerships.length > 0) {
      where.dealershipName = { in: filters.dealerships };
    }

    if (filters.vehicleInterest !== undefined) {
      where.vehicleInterest = filters.vehicleInterest;
    }

    if (filters.minIncome) {
      where.monthlyIncome = { gte: filters.minIncome };
    }

    if (filters.maxIncome) {
      where.monthlyIncome = { ...where.monthlyIncome, lte: filters.maxIncome };
    }

    if (filters.minCreditScore) {
      where.creditScore = { gte: filters.minCreditScore };
    }

    if (filters.employmentStatus && filters.employmentStatus.length > 0) {
      where.employmentStatus = { in: filters.employmentStatus };
    }

    if (filters.submittedWithin) {
      const date = new Date();
      date.setDate(date.getDate() - filters.submittedWithin);
      where.createdAt = { gte: date };
    }

    return where;
  }

  /**
   * Preview bulk purchase - show what would be purchased
   */
  async previewBulkPurchase(
    buyerId: string,
    filters: BulkPurchaseFilters
  ): Promise<BulkPurchasePreview> {
    const where = this.buildWhereClause(filters);
    const limit = filters.limit || 100;

    // Get matching leads
    const leads = await prisma.lead.findMany({
      where,
      orderBy: [
        { completenessScore: 'desc' },
        { createdAt: 'desc' }
      ],
      take: limit,
      select: {
        id: true,
        customerName: true,
        phoneNumber: true,
        dealershipName: true,
        province: true,
        city: true,
        completenessScore: true,
        qualityScore: true,
        priceFrozen: true,
        vehicleInterest: true,
        monthlyIncome: true,
        creditScore: true,
        createdAt: true,
      }
    });

    const matchingLeads = leads.length;
    const totalPrice = leads.reduce((sum, lead) => sum + Number(lead.priceFrozen || 0), 0);
    
    const discountPercent = this.calculateDiscount(matchingLeads);
    const discountAmount = (totalPrice * discountPercent) / 100;
    const finalPrice = totalPrice - discountAmount;

    return {
      matchingLeads,
      totalPrice,
      discount: {
        percent: discountPercent,
        amount: discountAmount,
      },
      finalPrice,
      leads: leads.slice(0, 10), // Return first 10 as sample
    };
  }

  /**
   * Execute bulk purchase
   */
  async executeBulkPurchase(
    buyerId: string,
    filters: BulkPurchaseFilters
  ): Promise<string> {
    const where = this.buildWhereClause(filters);
    const limit = filters.limit || 100;

    // Get all matching leads
    const leads = await prisma.lead.findMany({
      where,
      orderBy: [
        { completenessScore: 'desc' },
        { createdAt: 'desc' }
      ],
      take: limit,
    });

    if (leads.length === 0) {
      throw new Error('No leads match the specified filters');
    }

    const totalPrice = leads.reduce((sum, lead) => sum + Number(lead.priceFrozen || 0), 0);
    const discountPercent = this.calculateDiscount(leads.length);
    const discountAmount = (totalPrice * discountPercent) / 100;
    const finalPrice = totalPrice - discountAmount;

    // Check wallet balance
    const balance = await this.walletService.getBalance(buyerId);
    if (balance < finalPrice) {
      throw new Error(`Insufficient balance. Required: R${finalPrice.toFixed(2)}, Available: R${balance.toFixed(2)}`);
    }

    // Create bulk purchase record
    const bulkPurchase = await prisma.bulkPurchase.create({
      data: {
        id: generateUUID(),
        buyerId,
        totalLeads: leads.length,
        totalAmount: totalPrice,
        discountPercent,
        discountAmount,
        finalAmount: finalPrice,
        filters: filters as any,
        status: 'PROCESSING',
      }
    });

    // Process purchases asynchronously
    this.processBulkPurchase(bulkPurchase.id, buyerId, leads).catch(error => {
      logger.error('Bulk purchase processing failed', { 
        bulkPurchaseId: bulkPurchase.id, 
        error: error.message 
      });
    });

    return bulkPurchase.id;
  }

  /**
   * Process bulk purchase in background
   */
  private async processBulkPurchase(
    bulkPurchaseId: string,
    buyerId: string,
    leads: any[]
  ): Promise<void> {
    let processedLeads = 0;
    let failedLeads = 0;
    const agentCommissions = new Map<string, number>();

    try {
      // Deduct total amount from buyer wallet first
      const bulkPurchase = await prisma.bulkPurchase.findUnique({
        where: { id: bulkPurchaseId }
      });

      if (!bulkPurchase) {
        throw new Error('Bulk purchase not found');
      }

      await this.walletService.deductCredits(
        buyerId,
        Number(bulkPurchase.finalAmount),
        bulkPurchaseId,
        `Bulk purchase of ${leads.length} leads`
      );

      // Process each lead
      for (const lead of leads) {
        try {
          const price = Number(lead.priceFrozen || 0);

          // Update lead status
          await prisma.lead.update({
            where: { id: lead.id },
            data: {
              status: 'SOLD',
              buyerId,
            }
          });

          // Create bulk purchase lead record
          await prisma.bulkPurchaseLead.create({
            data: {
              id: generateUUID(),
              bulkPurchaseId,
              leadId: lead.id,
              price,
              status: 'SUCCESS',
            }
          });

          // Accumulate agent commissions
          const commission = price * 0.85; // 85% to agent
          const currentCommission = agentCommissions.get(lead.agentId) || 0;
          agentCommissions.set(lead.agentId, currentCommission + commission);

          processedLeads++;
        } catch (error: any) {
          failedLeads++;
          
          await prisma.bulkPurchaseLead.create({
            data: {
              id: generateUUID(),
              bulkPurchaseId,
              leadId: lead.id,
              price: Number(lead.priceFrozen || 0),
              status: 'FAILED',
              errorMessage: error.message,
            }
          });

          logger.error('Failed to process lead in bulk purchase', {
            bulkPurchaseId,
            leadId: lead.id,
            error: error.message
          });
        }
      }

      // Credit agents
      for (const [agentId, commission] of agentCommissions.entries()) {
        await this.walletService.addCredits(
          agentId,
          commission,
          bulkPurchaseId,
          `Bulk sale commission for ${processedLeads} leads`
        );

        await this.notificationService.create(
          agentId,
          'BULK_SALE',
          'Bulk Sale Commission',
          `Your leads were included in a bulk purchase. R${commission.toFixed(2)} credited to your wallet.`
        );
      }

      // Update bulk purchase status
      await prisma.bulkPurchase.update({
        where: { id: bulkPurchaseId },
        data: {
          status: 'COMPLETED',
          processedLeads,
          failedLeads,
          completedAt: new Date(),
        }
      });

      // Notify buyer
      await this.notificationService.create(
        buyerId,
        'BULK_PURCHASE_COMPLETE',
        'Bulk Purchase Complete',
        `Successfully purchased ${processedLeads} leads. ${failedLeads > 0 ? `${failedLeads} leads failed.` : ''}`
      );

    } catch (error: any) {
      // Mark as failed
      await prisma.bulkPurchase.update({
        where: { id: bulkPurchaseId },
        data: {
          status: 'FAILED',
          processedLeads,
          failedLeads,
          errorMessage: error.message,
          completedAt: new Date(),
        }
      });

      await this.notificationService.create(
        buyerId,
        'BULK_PURCHASE_FAILED',
        'Bulk Purchase Failed',
        `Bulk purchase failed: ${error.message}`
      );

      throw error;
    }
  }

  /**
   * Get bulk purchase status
   */
  async getBulkPurchaseStatus(bulkPurchaseId: string): Promise<any> {
    const bulkPurchase = await prisma.bulkPurchase.findUnique({
      where: { id: bulkPurchaseId },
      include: {
        leads: {
          include: {
            lead: {
              select: {
                customerName: true,
                phoneNumber: true,
                dealershipName: true,
                completenessScore: true,
              }
            }
          }
        }
      }
    });

    if (!bulkPurchase) {
      throw new Error('Bulk purchase not found');
    }

    return bulkPurchase;
  }

  /**
   * Get buyer's bulk purchase history
   */
  async getBulkPurchaseHistory(buyerId: string): Promise<any[]> {
    const bulkPurchases = await prisma.bulkPurchase.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { leads: true }
        }
      }
    });

    return bulkPurchases;
  }

  /**
   * Get available filter options (for UI dropdowns)
   */
  async getFilterOptions(): Promise<any> {
    const [provinces, cities, dealerships] = await Promise.all([
      prisma.lead.findMany({
        where: { status: 'AVAILABLE', province: { not: null } },
        select: { province: true },
        distinct: ['province'],
      }),
      prisma.lead.findMany({
        where: { status: 'AVAILABLE', city: { not: null } },
        select: { city: true },
        distinct: ['city'],
      }),
      prisma.lead.findMany({
        where: { status: 'AVAILABLE' },
        select: { dealershipName: true },
        distinct: ['dealershipName'],
      }),
    ]);

    return {
      provinces: provinces.map(p => p.province).filter(Boolean),
      cities: cities.map(c => c.city).filter(Boolean),
      dealerships: dealerships.map(d => d.dealershipName),
      employmentStatuses: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED'],
    };
  }
}
