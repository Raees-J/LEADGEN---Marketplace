import axios from 'axios';
import { logger } from '../monitoring/Logger';

export interface SMSMessage {
  to: string;
  message: string;
  reference?: string;
}

export interface SMSResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class SMSFactoryService {
  private apiKey: string;
  private apiUrl: string;
  private senderId: string;

  constructor() {
    this.apiKey = process.env.SMS_FACTORY_API_KEY || '';
    this.apiUrl = process.env.SMS_FACTORY_API_URL || 'https://api.smsfactory.co.za';
    this.senderId = process.env.SMS_FACTORY_SENDER_ID || 'DigiLead';
  }

  async sendSMS(message: SMSMessage): Promise<SMSResponse> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/send`,
        {
          key: this.apiKey,
          sender: this.senderId,
          recipients: [message.to],
          message: message.message,
          reference: message.reference
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      logger.info('SMS sent successfully', {
        to: message.to,
        messageId: response.data.messageId,
        reference: message.reference
      });

      return {
        success: true,
        messageId: response.data.messageId
      };
    } catch (error: any) {
      logger.error('SMS sending failed', {
        to: message.to,
        error: error.message,
        reference: message.reference
      });

      return {
        success: false,
        error: error.message
      };
    }
  }

  async sendConsentRequest(phoneNumber: string, customerName: string, dealershipName: string, leadId: string): Promise<SMSResponse> {
    const message = `Hi ${customerName}, you recently applied for vehicle finance with ${dealershipName}. Would you like to be contacted by a registered debt review provider for assistance? Reply YES to consent or NO to decline. Ref: ${leadId.substring(0, 8)}`;

    return this.sendSMS({
      to: phoneNumber,
      message,
      reference: leadId
    });
  }

  async sendLeadPurchaseNotification(phoneNumber: string, agentName: string, amount: number): Promise<SMSResponse> {
    const message = `Congratulations ${agentName}! Your lead has been purchased. R${amount.toFixed(2)} has been credited to your wallet.`;

    return this.sendSMS({
      to: phoneNumber,
      message
    });
  }

  async sendWelcomeSMS(phoneNumber: string, userName: string, role: string): Promise<SMSResponse> {
    const message = `Welcome to DigiLead, ${userName}! Your ${role} account has been created successfully. Start ${role === 'AGENT' ? 'submitting leads' : 'purchasing leads'} today.`;

    return this.sendSMS({
      to: phoneNumber,
      message
    });
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.apiUrl}/status`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
        timeout: 5000
      });
      return response.status === 200;
    } catch (error) {
      logger.error('SMS Factory health check failed', { error });
      return false;
    }
  }
}
