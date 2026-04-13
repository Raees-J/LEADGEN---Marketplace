# Payment Gateway Integration Guide

## Overview
This guide outlines the steps needed to integrate real payment processing into the DigiLead platform.

## Current State
- ✅ Mock wallet system with credit management
- ✅ Shopping cart with bulk purchases
- ✅ Transaction history tracking
- ❌ Real payment gateway integration
- ❌ Bank details collection
- ❌ Payment method management

## Recommended Payment Gateways

### 1. PayFast (Recommended for South Africa)
**Pros:**
- Local South African payment processor
- Supports all major SA banks
- Instant EFT, credit cards, debit cards
- Lower fees for local transactions
- Excellent local support

**Integration Steps:**
1. Register at https://www.payfast.co.za/
2. Get merchant credentials (merchant_id, merchant_key, passphrase)
3. Install PayFast SDK or use REST API
4. Implement payment flow

**Code Example:**
```javascript
// Backend - Initiate PayFast payment
const payfast = require('payfast');

app.post('/api/wallet/payfast/initiate', async (req, res) => {
  const { amount, userId } = req.body;
  
  const payment = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID,
    merchant_key: process.env.PAYFAST_MERCHANT_KEY,
    return_url: `${process.env.FRONTEND_URL}/wallet/payment-success`,
    cancel_url: `${process.env.FRONTEND_URL}/wallet/payment-cancelled`,
    notify_url: `${process.env.BACKEND_URL}/api/wallet/payfast/notify`,
    amount: amount,
    item_name: 'Wallet Top-up',
    custom_str1: userId
  };
  
  const paymentUrl = payfast.generatePaymentUrl(payment);
  res.json({ paymentUrl });
});

// Handle payment notification
app.post('/api/wallet/payfast/notify', (req, res) => {
  const data = req.body;
  
  if (payfast.validateSignature(data)) {
    // Payment successful - add credits to user wallet
    const userId = data.custom_str1;
    const amount = parseFloat(data.amount_gross);
    
    // Add transaction to database
    // Update user wallet balance
    
    res.status(200).send('OK');
  } else {
    res.status(400).send('Invalid signature');
  }
});
```

### 2. Stripe (International Option)
**Pros:**
- Global payment processor
- Excellent developer experience
- Supports multiple currencies
- Advanced fraud protection

**Integration Steps:**
1. Register at https://stripe.com/
2. Get API keys (publishable and secret)
3. Install Stripe SDK
4. Implement payment flow

### 3. Ozow (Instant EFT)
**Pros:**
- Instant bank transfers
- No card fees
- Real-time payment confirmation
- Popular in South Africa

## Implementation Plan

### Phase 1: PayFast Integration (Priority 1)

#### Backend Changes Required:

1. **Environment Variables**
```bash
PAYFAST_MERCHANT_ID=your_merchant_id
PAYFAST_MERCHANT_KEY=your_merchant_key
PAYFAST_PASSPHRASE=your_passphrase
PAYFAST_SANDBOX=true  # Set to false for production
```

2. **New API Endpoints**
- `POST /api/wallet/payfast/initiate` - Start payment process
- `POST /api/wallet/payfast/notify` - Handle payment notifications
- `GET /api/wallet/payfast/return` - Handle successful returns
- `GET /api/wallet/payfast/cancel` - Handle cancelled payments

3. **Database Schema Updates**
```sql
-- Add payment transactions table
CREATE TABLE payment_transactions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'ZAR',
  status ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',
  payment_method VARCHAR(50),
  gateway_transaction_id VARCHAR(255),
  gateway_response JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Add payment methods table
CREATE TABLE payment_methods (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  type ENUM('CARD', 'BANK_ACCOUNT') NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  card_last4 VARCHAR(4),
  card_brand VARCHAR(20),
  bank_name VARCHAR(100),
  account_last4 VARCHAR(4),
  encrypted_details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### Frontend Changes Required:

1. **Payment Method Selection**
- Update wallet page with payment method dropdown
- Add PayFast gateway option
- Show payment method management link

2. **Payment Flow**
- Redirect to PayFast payment page
- Handle return URLs (success/cancel)
- Show payment status updates

3. **Payment Method Management**
- Add/remove payment methods
- Set default payment method
- Secure storage of payment details

### Phase 2: Enhanced Features

#### Bank Account Verification
1. **Micro-deposits** - Send small amounts to verify account
2. **Bank API Integration** - Use bank APIs for instant verification
3. **Manual Verification** - Admin approval process

#### Recurring Payments
1. **Auto top-up** - Automatically add credits when balance is low
2. **Subscription plans** - Monthly credit packages
3. **Payment schedules** - Scheduled wallet top-ups

#### Advanced Security
1. **3D Secure** - Additional card authentication
2. **Fraud detection** - Monitor suspicious transactions
3. **PCI compliance** - Secure card data handling

## Security Considerations

### 1. Data Protection
- Never store full card numbers
- Use tokenization for payment methods
- Encrypt sensitive data at rest
- Use HTTPS for all payment communications

### 2. Compliance
- **PCI DSS** compliance for card data
- **POPIA** compliance for personal data (South Africa)
- **GDPR** compliance if serving EU customers

### 3. Fraud Prevention
- Implement rate limiting on payment attempts
- Monitor for suspicious patterns
- Use device fingerprinting
- Implement transaction limits

## Testing Strategy

### 1. Sandbox Testing
- Use PayFast sandbox environment
- Test all payment scenarios (success, failure, cancellation)
- Verify webhook handling
- Test payment method management

### 2. Integration Testing
- End-to-end payment flows
- Error handling scenarios
- Concurrent payment processing
- Database consistency checks

### 3. Security Testing
- Payment data encryption
- SQL injection prevention
- XSS protection
- CSRF token validation

## Deployment Checklist

### Pre-Production
- [ ] PayFast merchant account approved
- [ ] SSL certificate installed
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Payment webhooks tested
- [ ] Error monitoring configured

### Production
- [ ] Switch to production PayFast credentials
- [ ] Update webhook URLs
- [ ] Configure payment limits
- [ ] Set up transaction monitoring
- [ ] Enable fraud detection
- [ ] Configure backup payment methods

## Cost Estimation

### PayFast Fees (South Africa)
- **Credit Cards**: 2.9% + R2.00 per transaction
- **Instant EFT**: 1.45% (min R2.00, max R10.00)
- **Debit Cards**: 1.95% + R2.00 per transaction

### Development Time
- **PayFast Integration**: 2-3 weeks
- **Payment Method Management**: 1-2 weeks
- **Security Implementation**: 1 week
- **Testing & QA**: 1-2 weeks
- **Total**: 5-8 weeks

## Next Steps

1. **Immediate (Week 1)**
   - Register PayFast merchant account
   - Set up sandbox environment
   - Implement basic payment initiation

2. **Short Term (Weeks 2-4)**
   - Complete PayFast integration
   - Add payment method management
   - Implement webhook handling

3. **Medium Term (Weeks 5-8)**
   - Add security features
   - Implement fraud detection
   - Complete testing and QA

4. **Long Term (Months 2-3)**
   - Add additional payment gateways
   - Implement recurring payments
   - Add advanced analytics

## Support & Resources

- **PayFast Documentation**: https://developers.payfast.co.za/
- **PayFast Support**: support@payfast.co.za
- **Stripe Documentation**: https://stripe.com/docs
- **PCI Compliance Guide**: https://www.pcisecuritystandards.org/

## Conclusion

The payment integration is the final critical piece needed to make DigiLead production-ready. PayFast is recommended as the primary gateway for the South African market, with Stripe as a secondary option for international expansion.

The current mock implementation provides a solid foundation - the main work involves replacing the mock payment calls with real gateway integration and adding proper security measures.