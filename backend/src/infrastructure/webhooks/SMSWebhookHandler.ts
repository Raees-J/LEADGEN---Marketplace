import { Request, Response } from 'express';
import { LeadService } from '../../application/services/LeadService';
import { logger } from '../monitoring/Logger';
import prisma from '../database/PrismaClient';

export class SMSWebhookHandler {
  constructor(private leadService: LeadService) {}

  async handleIncomingSMS(req: Request, res: Response): Promise<void> {
    try {
      const { from, message, reference } = req.body;
      
      logger.info('Incoming SMS webhook', { from, message, reference });

      // Log SMS
      await prisma.sMSLog.create({
        data: {
          phoneNumber: from,
          message,
          status: 'RECEIVED',
          leadId: reference
        }
      });

      if (!reference) {
        res.status(200).json({ success: true, message: 'No reference found' });
        return;
      }

      // Find lead by reference
      const lead = await prisma.lead.findFirst({
        where: {
          id: reference,
          phoneNumber: from
        }
      });

      if (!lead) {
        logger.warn('Lead not found for SMS response', { reference, from });
        res.status(200).json({ success: true, message: 'Lead not found' });
        return;
      }

      // Process consent response
      const normalizedMessage = message.trim().toUpperCase();
      const consented = normalizedMessage.includes('YES') || normalizedMessage.includes('Y');
      const declined = normalizedMessage.includes('NO') || normalizedMessage.includes('N');

      if (consented || declined) {
        await this.leadService.verifyConsent(lead.id, consented);
        logger.info('Consent processed', { leadId: lead.id, consented });
      }

      res.status(200).json({ success: true, processed: true });
    } catch (error: any) {
      logger.error('SMS webhook processing failed', { error: error.message });
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async handleDeliveryStatus(req: Request, res: Response): Promise<void> {
    try {
      const { messageId, status, error } = req.body;
      
      logger.info('SMS delivery status', { messageId, status, error });

      await prisma.sMSLog.updateMany({
        where: { messageId },
        data: {
          status: status.toUpperCase(),
          error: error || null
        }
      });

      res.status(200).json({ success: true });
    } catch (error: any) {
      logger.error('Delivery status webhook failed', { error: error.message });
      res.status(500).json({ success: false, error: error.message });
    }
  }
}
