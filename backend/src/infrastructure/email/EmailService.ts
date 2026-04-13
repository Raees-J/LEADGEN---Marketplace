import nodemailer from 'nodemailer';
import { logger } from '../monitoring/Logger';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendWelcomeEmail(to: string, name: string, role: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@digilead.co.za',
        to,
        subject: 'Welcome to DigiLead',
        html: `
          <h1>Welcome to DigiLead, ${name}!</h1>
          <p>Your ${role} account has been created successfully.</p>
          <p>Start ${role === 'AGENT' ? 'submitting leads' : 'purchasing leads'} today.</p>
        `
      });
      logger.info('Welcome email sent', { to, role });
    } catch (error: any) {
      logger.error('Failed to send welcome email', { to, error: error.message });
    }
  }

  async sendLeadPurchaseEmail(to: string, leadDetails: any): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@digilead.co.za',
        to,
        subject: 'Lead Purchased Successfully',
        html: `
          <h1>Lead Purchase Confirmation</h1>
          <p>You have successfully purchased a lead.</p>
          <p><strong>Customer:</strong> ${leadDetails.customerName}</p>
          <p><strong>Phone:</strong> ${leadDetails.phoneNumber}</p>
          <p><strong>Price:</strong> R${leadDetails.price}</p>
        `
      });
      logger.info('Purchase email sent', { to });
    } catch (error: any) {
      logger.error('Failed to send purchase email', { to, error: error.message });
    }
  }

  async sendDisputeNotification(to: string, disputeDetails: any): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@digilead.co.za',
        to,
        subject: 'Dispute Raised',
        html: `
          <h1>Dispute Notification</h1>
          <p>A dispute has been raised for one of your leads.</p>
          <p><strong>Lead ID:</strong> ${disputeDetails.leadId}</p>
          <p><strong>Reason:</strong> ${disputeDetails.reason}</p>
        `
      });
      logger.info('Dispute email sent', { to });
    } catch (error: any) {
      logger.error('Failed to send dispute email', { to, error: error.message });
    }
  }
}
