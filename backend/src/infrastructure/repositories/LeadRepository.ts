import prisma from '../database/PrismaClient';
import { Lead, LeadStatus } from '../../domain/entities/Lead';

export class LeadRepository {
  async save(lead: Lead): Promise<void> {
    await prisma.lead.upsert({
      where: { id: lead.id },
      create: {
        id: lead.id,
        agentId: lead.agentId,
        buyerId: lead.buyerId,
        customerName: lead.customerName,
        phoneNumber: lead.phoneNumber,
        dealershipName: lead.dealershipName,
        status: lead.status,
        completenessScore: lead.completenessScore,
        qualityScore: lead.qualityScore,
        priceFrozen: lead.priceFrozen,
        consentVerifiedAt: lead.consentVerifiedAt,
        reservedUntil: lead.reservedUntil
      },
      update: {
        status: lead.status,
        buyerId: lead.buyerId,
        qualityScore: lead.qualityScore,
        priceFrozen: lead.priceFrozen,
        consentVerifiedAt: lead.consentVerifiedAt,
        reservedUntil: lead.reservedUntil
      }
    });
  }

  async findById(id: string): Promise<Lead | null> {
    const data = await prisma.lead.findUnique({ where: { id } });
    if (!data) return null;
    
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

  async findByAgent(agentId: string, limit: number = 50): Promise<Lead[]> {
    const data = await prisma.lead.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
    
    return data.map(d => new Lead(
      d.id, d.agentId, d.customerName, d.phoneNumber, d.dealershipName,
      d.status as LeadStatus, d.completenessScore, d.qualityScore,
      d.priceFrozen ? Number(d.priceFrozen) : undefined,
      d.buyerId || undefined, d.consentVerifiedAt || undefined, d.reservedUntil || undefined
    ));
  }

  async findAvailable(limit: number = 50): Promise<Lead[]> {
    const data = await prisma.lead.findMany({
      where: { status: LeadStatus.AVAILABLE },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
    
    return data.map(d => new Lead(
      d.id, d.agentId, d.customerName, d.phoneNumber, d.dealershipName,
      d.status as LeadStatus, d.completenessScore, d.qualityScore,
      d.priceFrozen ? Number(d.priceFrozen) : undefined,
      d.buyerId || undefined, d.consentVerifiedAt || undefined, d.reservedUntil || undefined
    ));
  }
}
