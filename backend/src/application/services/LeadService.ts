import { generateUUID } from '../../utils/uuid';
import { Lead, LeadStatus } from '../../domain/entities/Lead';
import { LeadRepository } from '../../infrastructure/repositories/LeadRepository';
import { WalletService } from './WalletService';
import { ScoringService, LeadData } from '../../domain/services/ScoringService';
import { PricingService } from '../../domain/services/PricingService';
import { addConsentSMSJob, addPurchaseNotificationJob, addAgentScoreUpdateJob } from '../../infrastructure/queue/LeadQueue';
import { NotificationService } from './NotificationService';
import { DuplicateDetectionService } from './DuplicateDetectionService';
import prisma from '../../infrastructure/database/PrismaClient';

export class LeadService {
  constructor(
    private leadRepo: LeadRepository,
    private walletService: WalletService,
    private notificationService: NotificationService,
    private duplicateDetectionService: DuplicateDetectionService
  ) {}

  async submitLead(agentId: string, data: LeadData, skipDuplicateCheck: boolean = false): Promise<Lead> {
    // Check for duplicates unless explicitly skipped (for confirmed submissions)
    if (!skipDuplicateCheck) {
      const duplicateCheck = await this.duplicateDetectionService.checkForDuplicates(
        data.phoneNumber,
        data.customerName,
        data.dealershipName,
        agentId
      );

      if (duplicateCheck.isDuplicate && !duplicateCheck.canSubmit) {
        throw new Error(duplicateCheck.message);
      }

      // If requires confirmation but not skipped, throw error with details
      if (duplicateCheck.requiresConfirmation) {
        const error: any = new Error(duplicateCheck.message);
        error.requiresConfirmation = true;
        error.duplicateDetails = duplicateCheck;
        throw error;
      }
    }

    const completenessScore = ScoringService.calculateCompletenessScore(data);
    const qualityScore = completenessScore; // Quality score starts same as completeness
    
    const lead = new Lead(
      generateUUID(),
      agentId,
      data.customerName,
      data.phoneNumber,
      data.dealershipName,
      LeadStatus.SUBMITTED,
      completenessScore,
      qualityScore
    );

    await this.leadRepo.save(lead);
    
    // Record duplicate check entry
    await this.duplicateDetectionService.recordDuplicateCheck(
      data.phoneNumber,
      data.customerName,
      data.dealershipName,
      agentId,
      lead.id,
      'ACTIVE'
    );
    
    // Queue SMS consent request
    await addConsentSMSJob(lead.id, data.phoneNumber, data.customerName, data.dealershipName);
    
    // Update agent score
    await addAgentScoreUpdateJob(agentId);
    
    // Notify agent
    await this.notificationService.create(
      agentId,
      'LEAD_SUBMITTED',
      'Lead Submitted',
      `Your lead for ${data.customerName} has been submitted and is pending verification.`
    );

    return lead;
  }

  async checkDuplicate(
    phoneNumber: string,
    customerName: string,
    dealershipName: string,
    agentId: string
  ) {
    return this.duplicateDetectionService.checkForDuplicates(
      phoneNumber,
      customerName,
      dealershipName,
      agentId
    );
  }

  async verifyConsent(leadId: string, consented: boolean): Promise<Lead> {
    const lead = await this.leadRepo.findById(leadId);
    if (!lead) throw new Error('Lead not found');

    if (consented) {
      lead.verifyConsent();
      lead.status = LeadStatus.AVAILABLE;
      
      // Get agent score for pricing
      const agentScore = await prisma.agentScore.findUnique({
        where: { agentId: lead.agentId }
      });
      
      const performanceMultiplier = this.getPerformanceMultiplier(agentScore?.tier || 'NEW');
      lead.priceFrozen = PricingService.calculatePrice(lead.completenessScore, performanceMultiplier);
    } else {
      lead.rejectConsent();
    }

    await this.leadRepo.save(lead);
    
    // Notify agent
    await this.notificationService.create(
      lead.agentId,
      consented ? 'LEAD_VERIFIED' : 'LEAD_REJECTED',
      consented ? 'Lead Verified' : 'Lead Rejected',
      consented 
        ? `Your lead has been verified and is now available for purchase at R${lead.priceFrozen}.`
        : 'Your lead was rejected due to customer declining consent.'
    );

    return lead;
  }

  async purchaseLead(buyerId: string, leadId: string): Promise<Lead> {
    const lead = await this.leadRepo.findById(leadId);
    if (!lead) throw new Error('Lead not found');
    if (!lead.canBePurchased()) throw new Error('Lead not available');

    const price = lead.calculatePrice();
    
    lead.reserve(buyerId);
    await this.leadRepo.save(lead);

    try {
      await this.walletService.deductCredits(buyerId, price, leadId, 'Lead purchase');
      
      const commission = PricingService.calculateAgentCommission(price, 'VERIFIED');
      await this.walletService.addCredits(lead.agentId, commission, leadId, 'Lead sale commission');
      
      lead.markAsSold();
      await this.leadRepo.save(lead);
      
      // Queue notifications
      await addPurchaseNotificationJob(leadId, lead.agentId, commission);
      
      await this.notificationService.create(
        lead.agentId,
        'LEAD_SOLD',
        'Lead Sold!',
        `Your lead has been purchased. R${commission.toFixed(2)} credited to your wallet.`
      );
      
      await this.notificationService.create(
        buyerId,
        'LEAD_PURCHASED',
        'Lead Purchased',
        `You have successfully purchased a lead for R${price.toFixed(2)}.`,
        { leadId, customerName: lead.customerName }
      );
      
      return lead;
    } catch (error) {
      lead.releaseReservation();
      await this.leadRepo.save(lead);
      throw error;
    }
  }

  async getAgentLeads(agentId: string, status?: string): Promise<Lead[]> {
    if (status) {
      const leads = await prisma.lead.findMany({
        where: { agentId, status: status as any },
        orderBy: { createdAt: 'desc' }
      });
      return leads.map((l: any) => this.mapToLead(l));
    }
    return this.leadRepo.findByAgent(agentId);
  }

  async getAvailableLeads(filters?: { minScore?: number; maxPrice?: number }): Promise<Lead[]> {
    const where: any = { status: LeadStatus.AVAILABLE };
    
    if (filters?.minScore) {
      where.completenessScore = { gte: filters.minScore };
    }
    if (filters?.maxPrice) {
      where.priceFrozen = { lte: filters.maxPrice };
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return leads.map((l: any) => this.mapToLead(l));
  }

  async getBuyerLeads(buyerId: string): Promise<Lead[]> {
    const leads = await prisma.lead.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' }
    });
    return leads.map((l: any) => this.mapToLead(l));
  }

  private getPerformanceMultiplier(tier: string): number {
    const multipliers: Record<string, number> = {
      'NEW': 0.9,
      'VERIFIED': 1.0,
      'PREMIUM': 1.1,
      'TOP': 1.2
    };
    return multipliers[tier] || 1.0;
  }

  private mapToLead(data: any): Lead {
    return new Lead(
      data.id,
      data.agentId,
      data.customerName,
      data.phoneNumber,
      data.dealershipName,
      data.status as LeadStatus,
      data.completenessScore,
      data.qualityScore || 0,
      data.priceFrozen ? Number(data.priceFrozen) : undefined,
      data.buyerId || undefined,
      data.consentVerifiedAt || undefined,
      data.reservedUntil || undefined
    );
  }
}
