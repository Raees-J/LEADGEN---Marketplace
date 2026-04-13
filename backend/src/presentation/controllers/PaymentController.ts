import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import PayFastService, { PayFastNotification } from '../../infrastructure/payment/PayFastService';
import prisma from '../../infrastructure/database/PrismaClient';
import { generateUUID } from '../../utils/uuid';

export class PaymentController {
  /**
   * Initiate wallet top-up payment
   */
  initiateTopUp = async (req: AuthRequest, res: Response) => {
    try {
      const { amount } = req.body;
      const userId = req.user!.id;

      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, firstName: true, lastName: true }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Validate amount
      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum < 10 || amountNum > 10000) {
        return res.status(400).json({ 
          error: 'Invalid amount. Must be between R10 and R10,000' 
        });
      }

      // Check if PayFast is configured
      if (!PayFastService.isConfigured()) {
        return res.status(503).json({ 
          error: 'Payment service not configured. Please contact support.' 
        });
      }

      // Create pending transaction
      const transaction = await prisma.walletTransaction.create({
        data: {
          id: generateUUID(),
          userId,
          type: 'CREDIT',
          amount: amountNum,
          balanceAfter: 0, // Will be updated after payment
          status: 'PENDING',
          description: `Wallet top-up - R${amountNum.toFixed(2)}`,
          metadata: JSON.stringify({ 
            paymentMethod: 'payfast',
            initiatedAt: new Date().toISOString()
          })
        }
      });

      // Generate PayFast payment data
      const paymentData = PayFastService.generatePaymentData({
        email_address: user.email,
        name_first: user.firstName,
        name_last: user.lastName,
        m_payment_id: transaction.id,
        amount: amountNum.toFixed(2),
        item_name: 'DigiLead Wallet Top-up',
        item_description: `Add R${amountNum.toFixed(2)} credits to wallet`,
        custom_str1: userId,
        custom_str2: 'wallet_topup',
        return_url: `${process.env.FRONTEND_URL}/payment-success?transaction_id=${transaction.id}`,
        cancel_url: `${process.env.FRONTEND_URL}/payment-cancelled?transaction_id=${transaction.id}`,
        notify_url: `${process.env.BACKEND_URL}/api/payments/payfast/notify`
      });

      // Generate signature
      const signature = PayFastService.generateSignature(
        paymentData, 
        process.env.PAYFAST_PASSPHRASE
      );

      res.json({
        transaction_id: transaction.id,
        payment_url: PayFastService.getPaymentUrl(paymentData),
        payment_data: { ...paymentData, signature },
        mode: PayFastService.getMode()
      });
    } catch (error: any) {
      console.error('Payment initiation error:', error);
      res.status(500).json({ error: 'Failed to initiate payment' });
    }
  };

  /**
   * Initiate lead purchase payment
   */
  initiatePurchase = async (req: AuthRequest, res: Response) => {
    try {
      const { leadIds } = req.body;
      const userId = req.user!.id;

      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, firstName: true, lastName: true }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (!Array.isArray(leadIds) || leadIds.length === 0) {
        return res.status(400).json({ error: 'No leads specified' });
      }

      // Get leads and calculate total
      const leads = await prisma.lead.findMany({
        where: {
          id: { in: leadIds },
          status: 'AVAILABLE'
        }
      });

      if (leads.length === 0) {
        return res.status(404).json({ error: 'No available leads found' });
      }

      // Calculate total amount (simplified - you may have complex pricing)
      const totalAmount = leads.reduce((sum, lead) => {
        const price = lead.priceFrozen ? Number(lead.priceFrozen) : 100; // Default R100
        return sum + price;
      }, 0);

      // Check if PayFast is configured
      if (!PayFastService.isConfigured()) {
        return res.status(503).json({ 
          error: 'Payment service not configured. Please contact support.' 
        });
      }

      // Create pending transaction
      const transaction = await prisma.walletTransaction.create({
        data: {
          id: generateUUID(),
          userId,
          type: 'DEBIT',
          amount: totalAmount,
          balanceAfter: 0, // Will be updated after payment
          status: 'PENDING',
          description: `Lead purchase - ${leads.length} lead(s)`,
          metadata: JSON.stringify({ 
            paymentMethod: 'payfast',
            leadIds,
            leadCount: leads.length,
            initiatedAt: new Date().toISOString()
          })
        }
      });

      // Generate PayFast payment data
      const paymentData = PayFastService.generatePaymentData({
        email_address: user.email,
        name_first: user.firstName,
        name_last: user.lastName,
        m_payment_id: transaction.id,
        amount: totalAmount.toFixed(2),
        item_name: `DigiLead Purchase - ${leads.length} Lead(s)`,
        item_description: `Purchase ${leads.length} qualified lead(s)`,
        custom_str1: userId,
        custom_str2: 'lead_purchase',
        custom_str3: JSON.stringify(leadIds),
        return_url: `${process.env.FRONTEND_URL}/payment-success?transaction_id=${transaction.id}`,
        cancel_url: `${process.env.FRONTEND_URL}/payment-cancelled?transaction_id=${transaction.id}`,
        notify_url: `${process.env.BACKEND_URL}/api/payments/payfast/notify`
      });

      // Generate signature
      const signature = PayFastService.generateSignature(
        paymentData, 
        process.env.PAYFAST_PASSPHRASE
      );

      res.json({
        transaction_id: transaction.id,
        payment_url: PayFastService.getPaymentUrl(paymentData),
        payment_data: { ...paymentData, signature },
        amount: totalAmount,
        lead_count: leads.length,
        mode: PayFastService.getMode()
      });
    } catch (error: any) {
      console.error('Purchase initiation error:', error);
      res.status(500).json({ error: 'Failed to initiate purchase' });
    }
  };

  /**
   * Handle PayFast ITN (Instant Transaction Notification)
   */
  handleNotification = async (req: AuthRequest, res: Response) => {
    try {
      const data: PayFastNotification = req.body;

      console.log('PayFast notification received:', data);

      // Verify signature
      if (!PayFastService.verifySignature(data)) {
        console.error('Invalid PayFast signature');
        return res.status(400).send('Invalid signature');
      }

      // Validate with PayFast servers
      const isValid = await PayFastService.validateNotification(data);
      if (!isValid) {
        console.error('PayFast validation failed');
        return res.status(400).send('Validation failed');
      }

      // Get transaction
      const transaction = await prisma.walletTransaction.findUnique({
        where: { id: data.m_payment_id }
      });

      if (!transaction) {
        console.error('Transaction not found:', data.m_payment_id);
        return res.status(404).send('Transaction not found');
      }

      // Check if already processed
      if (transaction.status === 'COMPLETED') {
        console.log('Transaction already processed:', transaction.id);
        return res.status(200).send('OK');
      }

      // Process based on payment status
      if (data.payment_status === 'COMPLETE') {
        await this.processSuccessfulPayment(transaction, data);
      } else {
        await this.processFailedPayment(transaction, data);
      }

      res.status(200).send('OK');
    } catch (error: any) {
      console.error('Notification handling error:', error);
      res.status(500).send('Error processing notification');
    }
  };

  /**
   * Process successful payment
   */
  private async processSuccessfulPayment(
    transaction: any, 
    data: PayFastNotification
  ) {
    try {
      const metadata = JSON.parse(transaction.metadata || '{}');
      const transactionType = metadata.custom_str2 || 'wallet_topup';

      if (transactionType === 'wallet_topup') {
        // Update wallet balance
        await prisma.$executeRaw`
          UPDATE "User" 
          SET "walletBalance" = COALESCE("walletBalance", 0) + ${transaction.amount}
          WHERE id = ${transaction.userId}
        `;
      } else if (transactionType === 'lead_purchase') {
        // Process lead purchase
        const leadIds = JSON.parse(metadata.custom_str3 || '[]');
        
        // Update leads to SOLD
        await prisma.lead.updateMany({
          where: { id: { in: leadIds } },
          data: { 
            status: 'SOLD',
            buyerId: transaction.userId
          }
        });
      }

      // Update transaction status
      await prisma.walletTransaction.update({
        where: { id: transaction.id },
        data: {
          status: 'COMPLETED',
          metadata: JSON.stringify({
            ...metadata,
            pf_payment_id: data.pf_payment_id,
            amount_gross: data.amount_gross,
            amount_fee: data.amount_fee,
            amount_net: data.amount_net,
            completedAt: new Date().toISOString()
          })
        }
      });

      console.log('Payment processed successfully:', transaction.id);
    } catch (error) {
      console.error('Error processing successful payment:', error);
      throw error;
    }
  }

  /**
   * Process failed payment
   */
  private async processFailedPayment(
    transaction: any, 
    data: PayFastNotification
  ) {
    try {
      const metadata = JSON.parse(transaction.metadata || '{}');

      // Update transaction status
      await prisma.walletTransaction.update({
        where: { id: transaction.id },
        data: {
          status: 'FAILED',
          metadata: JSON.stringify({
            ...metadata,
            pf_payment_id: data.pf_payment_id,
            payment_status: data.payment_status,
            failedAt: new Date().toISOString()
          })
        }
      });

      console.log('Payment failed:', transaction.id);
    } catch (error) {
      console.error('Error processing failed payment:', error);
      throw error;
    }
  }

  /**
   * Get transaction status
   */
  getTransactionStatus = async (req: AuthRequest, res: Response) => {
    try {
      const { transactionId } = req.params;
      const userId = req.user!.id;

      const transaction = await prisma.walletTransaction.findFirst({
        where: {
          id: transactionId,
          userId
        }
      });

      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found' });
      }

      res.json({
        transaction_id: transaction.id,
        status: transaction.status,
        amount: transaction.amount,
        type: transaction.type,
        description: transaction.description,
        created_at: transaction.createdAt
      });
    } catch (error: any) {
      console.error('Get transaction status error:', error);
      res.status(500).json({ error: 'Failed to get transaction status' });
    }
  };
}
