import Queue from 'bull';
import { SMSFactoryService } from '../external-services/SMSFactoryService';
import { LeadRepository } from '../repositories/LeadRepository';
import { UserRepository } from '../repositories/UserRepository';
import { logger } from '../monitoring/Logger';

const smsService = new SMSFactoryService();
const leadRepo = new LeadRepository();
const userRepo = new UserRepository();

export const leadQueue = new Queue('lead-processing', process.env.REDIS_URL || 'redis://localhost:6379');

// Process SMS consent requests
leadQueue.process('send-consent-sms', async (job) => {
  const { leadId, phoneNumber, customerName, dealershipName } = job.data;
  
  logger.info('Processing consent SMS', { leadId });
  
  const result = await smsService.sendConsentRequest(phoneNumber, customerName, dealershipName, leadId);
  
  if (!result.success) {
    throw new Error(`SMS sending failed: ${result.error}`);
  }
  
  return { messageId: result.messageId };
});

// Process lead purchase notifications
leadQueue.process('notify-lead-purchase', async (job) => {
  const { leadId, agentId, amount } = job.data;
  
  const agent = await userRepo.findById(agentId);
  if (!agent || !agent.phoneNumber) {
    logger.warn('Agent not found or no phone number', { agentId });
    return;
  }
  
  await smsService.sendLeadPurchaseNotification(agent.phoneNumber, agent.fullName, amount);
  
  return { notified: true };
});

// Process expired lead reservations
leadQueue.process('release-expired-reservations', async (job) => {
  const prisma = (await import('../database/PrismaClient')).default;
  
  const expiredLeads = await prisma.lead.findMany({
    where: {
      status: 'RESERVED',
      reservedUntil: {
        lt: new Date()
      }
    }
  });
  
  for (const lead of expiredLeads) {
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        status: 'AVAILABLE',
        buyerId: null,
        reservedUntil: null
      }
    });
    
    logger.info('Released expired reservation', { leadId: lead.id });
  }
  
  return { released: expiredLeads.length };
});

// Process agent scoring updates
leadQueue.process('update-agent-score', async (job) => {
  const { agentId } = job.data;
  
  const prisma = (await import('../database/PrismaClient')).default;
  
  // Calculate agent metrics
  const leads = await prisma.lead.findMany({
    where: { agentId }
  });
  
  const totalLeads = leads.length;
  const verifiedLeads = leads.filter(l => l.status === 'VERIFIED' || l.status === 'AVAILABLE' || l.status === 'SOLD').length;
  const soldLeads = leads.filter(l => l.status === 'SOLD').length;
  const rejectedLeads = leads.filter(l => l.status === 'REJECTED').length;
  
  const verificationRate = totalLeads > 0 ? (verifiedLeads / totalLeads) * 100 : 0;
  const conversionRate = verifiedLeads > 0 ? (soldLeads / verifiedLeads) * 100 : 0;
  const rejectionRate = totalLeads > 0 ? (rejectedLeads / totalLeads) * 100 : 0;
  
  const score = Math.round(
    (verificationRate * 0.4) + 
    (conversionRate * 0.4) + 
    ((100 - rejectionRate) * 0.2)
  );
  
  await prisma.agentScore.upsert({
    where: { agentId },
    create: {
      agentId,
      score,
      totalLeads,
      verifiedLeads,
      soldLeads,
      verificationRate,
      conversionRate
    },
    update: {
      score,
      totalLeads,
      verifiedLeads,
      soldLeads,
      verificationRate,
      conversionRate,
      updatedAt: new Date()
    }
  });
  
  logger.info('Agent score updated', { agentId, score });
  
  return { score };
});

export const addConsentSMSJob = async (leadId: string, phoneNumber: string, customerName: string, dealershipName: string) => {
  await leadQueue.add('send-consent-sms', { leadId, phoneNumber, customerName, dealershipName }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    }
  });
};

export const addPurchaseNotificationJob = async (leadId: string, agentId: string, amount: number) => {
  await leadQueue.add('notify-lead-purchase', { leadId, agentId, amount });
};

export const addAgentScoreUpdateJob = async (agentId: string) => {
  await leadQueue.add('update-agent-score', { agentId }, {
    delay: 5000 // Delay 5 seconds to batch updates
  });
};
