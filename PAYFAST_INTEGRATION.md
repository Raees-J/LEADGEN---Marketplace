# PayFast Integration Guide

**Status:** ✅ IMPLEMENTED  
**Last Updated:** 2026-04-08

---

## ✅ What's Implemented

### Backend
- [x] PayFastService - Complete payment processing service
- [x] PaymentController - Wallet top-up and lead purchase endpoints
- [x] Payment routes integrated
- [x] Signature generation and verification
- [x] ITN (Instant Transaction Notification) handling
- [x] Database schema updated with payment fields
- [x] Transaction status tracking

### Features
- [x] Wallet top-up via PayFast
- [x] Lead purchase via PayFast
- [x] Payment status tracking
- [x] Automatic payment verification
- [x] Secure signature validation
- [x] Sandbox and production modes

---

## 🚀 Setup Instructions

### 1. Get PayFast Credentials

**Sandbox (Testing):**
1. Go to [PayFast Sandbox](https://sandbox.payfast.co.za)
2. Register for a sandbox account
3. Get your credentials:
   - Merchant ID: `10000100`
   - Merchant Key: `46f0cd694581a`
   - Passphrase: (create your own)

**Production:**
1. Go to [PayFast](https://www.payfast.co.za)
2. Register for a merchant account
3. Complete verification process
4. Get your production credentials from dashboard

### 2. Configure Environment Variables

**Backend (.env or Render Environment Variables):**
```bash
# PayFast Credentials
PAYFAST_MERCHANT_ID=10000100
PAYFAST_MERCHANT_KEY=46f0cd694581a
PAYFAST_PASSPHRASE=your-secure-passphrase
PAYFAST_MODE=sandbox  # Change to 'live' for production

# URLs for PayFast callbacks
FRONTEND_URL=https://your-frontend.onrender.com
BACKEND_URL=https://leadgen-marketplace.onrender.com
```

### 3. Deploy Database Migration

```bash
# In Render backend shell or locally
npx prisma migrate deploy
```

---

## 📡 API Endpoints

### 1. Initiate Wallet Top-Up

**Endpoint:** `POST /api/payments/topup`  
**Auth:** Required  
**Body:**
```json
{
  "amount": 100.00
}
```

**Response:**
```json
{
  "transaction_id": "uuid",
  "payment_url": "https://sandbox.payfast.co.za/eng/process?...",
  "payment_data": {
    "merchant_id": "10000100",
    "merchant_key": "46f0cd694581a",
    "amount": "100.00",
    "item_name": "DigiLead Wallet Top-up",
    "m_payment_id": "transaction-uuid",
    "signature": "generated-signature"
  },
  "mode": "sandbox"
}
```

### 2. Initiate Lead Purchase

**Endpoint:** `POST /api/payments/purchase`  
**Auth:** Required  
**Body:**
```json
{
  "leadIds": ["lead-id-1", "lead-id-2"]
}
```

**Response:**
```json
{
  "transaction_id": "uuid",
  "payment_url": "https://sandbox.payfast.co.za/eng/process?...",
  "amount": 200.00,
  "lead_count": 2,
  "mode": "sandbox"
}
```

### 3. Get Transaction Status

**Endpoint:** `GET /api/payments/transaction/:transactionId`  
**Auth:** Required  

**Response:**
```json
{
  "transaction_id": "uuid",
  "status": "COMPLETED",
  "amount": 100.00,
  "type": "CREDIT",
  "description": "Wallet top-up - R100.00",
  "created_at": "2026-04-08T10:00:00Z"
}
```

### 4. PayFast ITN Callback

**Endpoint:** `POST /api/payments/payfast/notify`  
**Auth:** None (PayFast callback)  
**Body:** PayFast ITN data

This endpoint is called automatically by PayFast after payment.

---

## 🔄 Payment Flow

### Wallet Top-Up Flow:

1. **User initiates top-up**
   - Frontend calls `/api/payments/topup`
   - Backend creates PENDING transaction
   - Returns PayFast payment URL

2. **User redirected to PayFast**
   - User enters payment details
   - PayFast processes payment

3. **PayFast sends ITN**
   - PayFast calls `/api/payments/payfast/notify`
   - Backend verifies signature
   - Backend validates with PayFast servers
   - Backend updates transaction status
   - Backend updates wallet balance

4. **User redirected back**
   - Success: `/payment-success?transaction_id=xxx`
   - Cancel: `/payment-cancelled?transaction_id=xxx`

### Lead Purchase Flow:

1. **User initiates purchase**
   - Frontend calls `/api/payments/purchase` with leadIds
   - Backend creates PENDING transaction
   - Returns PayFast payment URL

2. **Payment processing** (same as above)

3. **On success:**
   - Transaction marked COMPLETED
   - Leads marked as SOLD
   - Leads assigned to buyer

---

## 🔐 Security Features

### Signature Verification
- All PayFast requests include MD5 signature
- Backend verifies signature before processing
- Prevents tampering and fraud

### Server Validation
- Backend validates payment with PayFast servers
- Ensures payment actually came from PayFast
- Double verification for security

### Transaction Tracking
- All transactions logged in database
- Status tracking (PENDING, COMPLETED, FAILED)
- Metadata stored for audit trail

---

## 🧪 Testing

### Test Cards (Sandbox Only)

**Successful Payment:**
- Card Number: `4000000000000002`
- Expiry: Any future date
- CVV: Any 3 digits

**Failed Payment:**
- Card Number: `4000000000000010`

### Test Flow:

1. Start backend and frontend locally
2. Set `PAYFAST_MODE=sandbox`
3. Use sandbox credentials
4. Initiate payment
5. Use test card on PayFast page
6. Verify ITN callback received
7. Check transaction status updated

---

## 📊 Database Schema

### WalletTransaction Updates:

```prisma
model WalletTransaction {
  id           String          @id
  userId       String
  type         TransactionType
  amount       Decimal
  balanceAfter Decimal
  reference    String?
  leadId       String?
  description  String?
  status       String          @default("COMPLETED") // NEW
  metadata     String?         // NEW - JSON string
  createdAt    DateTime
  
  @@index([status])
}
```

**Status Values:**
- `PENDING` - Payment initiated, awaiting confirmation
- `COMPLETED` - Payment successful
- `FAILED` - Payment failed or cancelled

**Metadata JSON:**
```json
{
  "paymentMethod": "payfast",
  "pf_payment_id": "12345",
  "amount_gross": "100.00",
  "amount_fee": "2.30",
  "amount_net": "97.70",
  "leadIds": ["lead-1", "lead-2"],
  "initiatedAt": "2026-04-08T10:00:00Z",
  "completedAt": "2026-04-08T10:05:00Z"
}
```

---

## 🚨 Troubleshooting

### Payment not completing:

1. **Check ITN URL is accessible:**
   ```bash
   curl -X POST https://your-backend.onrender.com/api/payments/payfast/notify
   ```

2. **Check PayFast logs:**
   - Login to PayFast dashboard
   - Check ITN logs
   - Verify callback attempts

3. **Check backend logs:**
   - Look for "PayFast notification received"
   - Check for signature verification errors
   - Check for validation errors

### Signature verification failing:

1. Verify passphrase matches in:
   - Backend environment variables
   - PayFast dashboard settings

2. Check all required fields are present

3. Verify URL encoding is correct

### ITN not received:

1. Check BACKEND_URL is correct and accessible
2. Verify no firewall blocking PayFast IPs
3. Check Render logs for incoming requests
4. Test ITN URL manually

---

## 🔄 Migration to Production

### Checklist:

- [ ] Get production PayFast credentials
- [ ] Update environment variables:
  ```bash
  PAYFAST_MERCHANT_ID=<production-id>
  PAYFAST_MERCHANT_KEY=<production-key>
  PAYFAST_PASSPHRASE=<production-passphrase>
  PAYFAST_MODE=live
  ```
- [ ] Update PayFast dashboard with production URLs
- [ ] Test with small real payment
- [ ] Monitor first few transactions closely
- [ ] Set up payment alerts

### PayFast Dashboard Settings:

1. Go to Settings → Integration
2. Set ITN URL: `https://your-backend.onrender.com/api/payments/payfast/notify`
3. Set Return URL: `https://your-frontend.onrender.com/payment-success`
4. Set Cancel URL: `https://your-frontend.onrender.com/payment-cancelled`
5. Enable ITN
6. Save settings

---

## 📈 Monitoring

### What to Monitor:

1. **Transaction Success Rate**
   - Target: > 95%
   - Alert if < 90%

2. **ITN Callback Success**
   - All payments should receive ITN
   - Alert if ITN not received within 5 minutes

3. **Signature Verification**
   - Should always pass
   - Alert on any failures

4. **Payment Processing Time**
   - Target: < 2 minutes
   - Alert if > 5 minutes

### Logs to Check:

```bash
# Backend logs
"PayFast notification received"
"Payment processed successfully"
"Payment failed"
"Invalid PayFast signature"
"PayFast validation failed"
```

---

## 💰 Fees

### PayFast Fees:

- **Transaction Fee:** 2.9% + R2.00
- **Minimum:** R2.00
- **Maximum:** R200.00

**Example:**
- R100 payment = R2.00 + R2.90 = R4.90 fee
- You receive: R95.10

### Pricing Strategy:

Consider adding fees to user's payment:
```javascript
const userAmount = 100;
const feePercentage = 0.029;
const feeFixed = 2.00;
const totalFee = (userAmount * feePercentage) + feeFixed;
const totalCharge = userAmount + totalFee;
```

---

## 🎯 Next Steps

1. ✅ PayFast integration complete
2. ⏳ Test in sandbox mode
3. ⏳ Get production credentials
4. ⏳ Deploy to production
5. ⏳ Monitor first transactions
6. ⏳ Optimize user experience

---

## 📞 Support

**PayFast Support:**
- Email: support@payfast.co.za
- Phone: 087 820 7030
- Hours: Mon-Fri 8am-5pm SAST

**Documentation:**
- [PayFast API Docs](https://developers.payfast.co.za)
- [Integration Guide](https://developers.payfast.co.za/docs)
- [ITN Guide](https://developers.payfast.co.za/docs#instant_transaction_notification)

---

**Status:** ✅ Ready for testing  
**Next:** Get PayFast sandbox credentials and test
