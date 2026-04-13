import crypto from 'crypto';
import axios from 'axios';

export interface PayFastPaymentData {
  merchant_id: string;
  merchant_key: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  name_first?: string;
  name_last?: string;
  email_address: string;
  m_payment_id: string;
  amount: string;
  item_name: string;
  item_description?: string;
  custom_str1?: string;
  custom_str2?: string;
  custom_str3?: string;
  custom_int1?: string;
  custom_int2?: string;
}

export interface PayFastNotification {
  m_payment_id: string;
  pf_payment_id: string;
  payment_status: string;
  item_name: string;
  item_description?: string;
  amount_gross: string;
  amount_fee: string;
  amount_net: string;
  custom_str1?: string;
  custom_str2?: string;
  custom_str3?: string;
  custom_int1?: string;
  custom_int2?: string;
  name_first?: string;
  name_last?: string;
  email_address?: string;
  merchant_id: string;
  signature: string;
}

export class PayFastService {
  private merchantId: string;
  private merchantKey: string;
  private passphrase: string;
  private mode: 'sandbox' | 'live';
  private baseUrl: string;

  constructor() {
    this.merchantId = process.env.PAYFAST_MERCHANT_ID || '';
    this.merchantKey = process.env.PAYFAST_MERCHANT_KEY || '';
    this.passphrase = process.env.PAYFAST_PASSPHRASE || '';
    this.mode = (process.env.PAYFAST_MODE as 'sandbox' | 'live') || 'sandbox';
    
    this.baseUrl = this.mode === 'sandbox' 
      ? 'https://sandbox.payfast.co.za/eng/process'
      : 'https://www.payfast.co.za/eng/process';

    if (!this.merchantId || !this.merchantKey) {
      console.warn('PayFast credentials not configured. Payment processing will not work.');
    }
  }

  /**
   * Generate payment form data for PayFast
   */
  generatePaymentData(data: Partial<PayFastPaymentData>): PayFastPaymentData {
    const paymentData: PayFastPaymentData = {
      merchant_id: this.merchantId,
      merchant_key: this.merchantKey,
      return_url: data.return_url || `${process.env.FRONTEND_URL}/payment-success`,
      cancel_url: data.cancel_url || `${process.env.FRONTEND_URL}/payment-cancelled`,
      notify_url: data.notify_url || `${process.env.BACKEND_URL}/api/payments/payfast/notify`,
      email_address: data.email_address || '',
      m_payment_id: data.m_payment_id || this.generatePaymentId(),
      amount: data.amount || '0.00',
      item_name: data.item_name || 'DigiLead Purchase',
      item_description: data.item_description,
      name_first: data.name_first,
      name_last: data.name_last,
      custom_str1: data.custom_str1,
      custom_str2: data.custom_str2,
      custom_str3: data.custom_str3,
      custom_int1: data.custom_int1,
      custom_int2: data.custom_int2,
    };

    return paymentData;
  }

  /**
   * Generate signature for PayFast payment
   */
  generateSignature(data: Record<string, any>, passphrase?: string): string {
    // Create parameter string
    let pfParamString = '';
    for (const key in data) {
      if (data.hasOwnProperty(key) && key !== 'signature') {
        const value = data[key];
        if (value !== '' && value !== null && value !== undefined) {
          pfParamString += `${key}=${encodeURIComponent(value).replace(/%20/g, '+')}&`;
        }
      }
    }

    // Remove last ampersand
    pfParamString = pfParamString.slice(0, -1);

    // Add passphrase if provided
    if (passphrase) {
      pfParamString += `&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, '+')}`;
    }

    // Generate signature
    return crypto.createHash('md5').update(pfParamString).digest('hex');
  }

  /**
   * Verify PayFast notification signature
   */
  verifySignature(data: PayFastNotification): boolean {
    const signature = data.signature;
    const calculatedSignature = this.generateSignature(data, this.passphrase);
    
    return signature === calculatedSignature;
  }

  /**
   * Validate PayFast notification from PayFast servers
   */
  async validateNotification(data: PayFastNotification): Promise<boolean> {
    try {
      // Check if signature is valid
      if (!this.verifySignature(data)) {
        console.error('PayFast signature verification failed');
        return false;
      }

      // Verify payment status with PayFast
      const response = await axios.post(
        `${this.baseUrl.replace('/eng/process', '/eng/query/validate')}`,
        new URLSearchParams(data as any).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      return response.data === 'VALID';
    } catch (error) {
      console.error('PayFast validation error:', error);
      return false;
    }
  }

  /**
   * Get payment form URL with data
   */
  getPaymentUrl(data: PayFastPaymentData): string {
    const signature = this.generateSignature(data, this.passphrase);
    const params = new URLSearchParams({ ...data, signature } as any);
    return `${this.baseUrl}?${params.toString()}`;
  }

  /**
   * Generate unique payment ID
   */
  private generatePaymentId(): string {
    return `PF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if PayFast is configured
   */
  isConfigured(): boolean {
    return !!(this.merchantId && this.merchantKey);
  }

  /**
   * Get current mode
   */
  getMode(): 'sandbox' | 'live' {
    return this.mode;
  }
}

export default new PayFastService();
