import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { LeadService } from '../../application/services/LeadService';

export class LeadController {
  constructor(private leadService: LeadService) {}

  checkDuplicate = async (req: AuthRequest, res: Response) => {
    try {
      const { phoneNumber, customerName, dealershipName } = req.body;
      const agentId = req.user!.id;

      const result = await this.leadService.checkDuplicate(
        phoneNumber,
        customerName,
        dealershipName,
        agentId
      );
      
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  submitLead = async (req: AuthRequest, res: Response) => {
    try {
      const leadData = req.body;
      const agentId = req.user!.id;
      const skipDuplicateCheck = req.body.confirmDuplicate === true;

      const lead = await this.leadService.submitLead(agentId, leadData, skipDuplicateCheck);
      
      res.status(201).json({ lead });
    } catch (error: any) {
      // Handle duplicate confirmation required
      if (error.requiresConfirmation) {
        return res.status(409).json({
          error: error.message,
          requiresConfirmation: true,
          duplicateDetails: error.duplicateDetails,
        });
      }
      
      res.status(400).json({ error: error.message });
    }
  };

  getMyLeads = async (req: AuthRequest, res: Response) => {
    try {
      const agentId = req.user!.id;
      const leads = await this.leadService.getAgentLeads(agentId);
      res.json({ leads });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getAvailableLeads = async (req: AuthRequest, res: Response) => {
    try {
      const leads = await this.leadService.getAvailableLeads();
      res.json({ leads });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  purchaseLead = async (req: AuthRequest, res: Response) => {
    try {
      const { leadId } = req.params;
      const buyerId = req.user!.id;

      const lead = await this.leadService.purchaseLead(buyerId, leadId);
      
      res.json({ lead, message: 'Lead purchased successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  verifyConsent = async (req: AuthRequest, res: Response) => {
    try {
      const { leadId } = req.params;
      const { consented } = req.body;

      const lead = await this.leadService.verifyConsent(leadId, consented);
      
      res.json({ lead });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
