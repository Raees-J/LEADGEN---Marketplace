# Setup and Testing Guide

## Quick Start (10 Minutes)

### Step 1: Run Database Migration
```bash
cd backend
npx prisma migrate dev --name add_bulk_purchase_and_duplicate_prevention
npx prisma generate
```

Expected output:
```
✔ Generated Prisma Client
✔ The migration has been created successfully
```

### Step 2: Verify Backend Compilation
```bash
npm run build
```

Expected output:
```
✓ Compiled successfully
```

### Step 3: Restart Backend (if running)
```bash
# Stop current backend (Ctrl+C)
npm run dev
```

Expected output:
```
info: 🚀 DigiLead API running on port 5000
```

### Step 4: Restart Frontend (if running)
```bash
cd ../frontend
# Stop current frontend (Ctrl+C)
npm run dev
```

Expected output:
```
✓ Ready in X.Xs
- Local: http://localhost:3001
```

---

## Testing New Features

### Test 1: Duplicate Detection (5 minutes)

#### 1.1 Submit First Lead
1. Go to http://localhost:3001/login
2. Login as agent:
   - Email: `agent@test.com`
   - Password: `password123`
3. Go to "Submit Lead"
4. Fill in:
   - Customer Name: `Test Customer`
   - Phone: `+27821234567`
   - Dealership: `Test Motors`
5. Complete all steps and submit
6. Should see: "Lead submitted successfully!"

#### 1.2 Test Exact Duplicate (Should Block)
1. Try to submit the same lead again
2. Same phone + same dealership
3. Should see error: "This customer has already been submitted to Test Motors"
4. ✅ PASS if blocked

#### 1.3 Test Cooldown Period (Should Block)
1. Try to submit same phone to different dealership
2. Phone: `+27821234567`
3. Dealership: `Different Motors`
4. Should see error about cooldown period
5. ✅ PASS if blocked with cooldown message

#### 1.4 Test Similar Phone (Should Warn)
1. Submit lead with slightly different phone
2. Phone: `+27821234568` (last digit different)
3. Should see warning about similar phone
4. ✅ PASS if warning shown (not blocked)

---

### Test 2: Bulk Purchase (10 minutes)

#### 2.1 Create Test Leads
First, create some test leads as an agent:
1. Submit 5-10 leads with different phone numbers
2. Wait for SMS verification (or manually verify as admin)

#### 2.2 Preview Bulk Purchase
1. Logout and login as buyer:
   - Email: `buyer@test.com`
   - Password: `password123`
2. Go to "Bulk Purchase" in sidebar
3. Set filters:
   - Min Score: 70
   - Max Price: 200
   - Limit: 10
4. Click "Preview Purchase"
5. Should see:
   - Matching leads count
   - Total price
   - Discount percentage
   - Sample leads table
6. ✅ PASS if preview shows correctly

#### 2.3 Execute Bulk Purchase
1. Click "Purchase All Leads"
2. Confirm purchase
3. Should see: "Bulk purchase initiated!"
4. Go to "Bulk History" page
5. Should see purchase with status "PROCESSING" or "COMPLETED"
6. ✅ PASS if purchase appears in history

#### 2.4 Check Bulk Purchase Details
1. Click "View Details" on the purchase
2. Should see:
   - Total leads
   - Processed count
   - Discount applied
   - Final amount
   - Filter criteria
3. ✅ PASS if all details shown correctly

---

### Test 3: API Endpoints (5 minutes)

#### 3.1 Test Duplicate Check API
```bash
# Get auth token first
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"agent@test.com","password":"password123"}'

# Copy the token from response

# Test duplicate check
curl -X POST http://localhost:5000/api/leads/check-duplicate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "phoneNumber": "+27821234567",
    "customerName": "Test Customer",
    "dealershipName": "Test Motors"
  }'
```

Expected response:
```json
{
  "isDuplicate": true,
  "duplicateType": "SAME_DEALERSHIP",
  "canSubmit": false,
  "message": "This customer has already been submitted..."
}
```

#### 3.2 Test Bulk Purchase Preview API
```bash
curl -X POST http://localhost:5000/api/leads/bulk/preview \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_BUYER_TOKEN" \
  -d '{
    "minScore": 70,
    "maxPrice": 200,
    "limit": 10
  }'
```

Expected response:
```json
{
  "matchingLeads": 5,
  "totalPrice": 600.00,
  "discount": {
    "percent": 5,
    "amount": 30.00
  },
  "finalPrice": 570.00,
  "leads": [...]
}
```

---

## Database Verification

### Check New Tables Created
```bash
cd backend
npx prisma studio
```

Should see new tables:
- ✅ BulkPurchase
- ✅ BulkPurchaseLead
- ✅ DuplicateCheck
- ✅ AgentViolation

### Check Data
1. Open Prisma Studio (http://localhost:5555)
2. Click on "DuplicateCheck" table
3. Should see entries for submitted leads
4. Click on "BulkPurchase" table
5. Should see bulk purchase records

---

## Common Issues & Solutions

### Issue 1: Migration Fails
```
Error: Migration failed to apply
```

**Solution:**
```bash
# Check database connection
npx prisma db pull

# If that works, try:
npx prisma migrate resolve --applied MIGRATION_NAME
npx prisma generate
```

### Issue 2: TypeScript Errors
```
Cannot find module '@prisma/client'
```

**Solution:**
```bash
npx prisma generate
npm install
npm run build
```

### Issue 3: Backend Won't Start
```
Error: Port 5000 already in use
```

**Solution:**
```bash
# Windows - Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in backend/.env
PORT=5001
```

### Issue 4: Duplicate Check Not Working
```
Leads submitting without duplicate check
```

**Solution:**
1. Check backend logs for errors
2. Verify DuplicateDetectionService is initialized
3. Check routes are properly configured
4. Test API endpoint directly with curl

### Issue 5: Bulk Purchase Fails
```
Insufficient balance error
```

**Solution:**
1. Add credits to buyer wallet first
2. Go to Wallet page
3. Add credits (use test payment)
4. Try bulk purchase again

---

## Performance Testing

### Test Large Bulk Purchase
```bash
# Create 100 test leads (as admin)
# Then try bulk purchase with limit: 100
```

Expected:
- Preview should load in < 2 seconds
- Purchase should process in < 30 seconds
- All leads should be marked as SOLD
- Agents should receive commissions

### Test Concurrent Submissions
```bash
# Submit multiple leads simultaneously
# Check for race conditions
```

Expected:
- No duplicate leads created
- All submissions processed correctly
- Duplicate detection works for concurrent requests

---

## Security Testing

### Test 1: Unauthorized Access
```bash
# Try bulk purchase without auth token
curl -X POST http://localhost:5000/api/leads/bulk/preview \
  -H "Content-Type: application/json" \
  -d '{"minScore": 70}'
```

Expected: 401 Unauthorized

### Test 2: Role-Based Access
```bash
# Try bulk purchase as AGENT (should fail)
# Login as agent, get token
# Try to access bulk purchase endpoint
```

Expected: 403 Forbidden

### Test 3: SQL Injection
```bash
# Try malicious input in filters
curl -X POST http://localhost:5000/api/leads/bulk/preview \
  -H "Authorization: Bearer TOKEN" \
  -d '{"minScore": "70; DROP TABLE Lead;"}'
```

Expected: Validation error or safe handling

---

## Load Testing (Optional)

### Using Apache Bench
```bash
# Test duplicate check endpoint
ab -n 100 -c 10 -H "Authorization: Bearer TOKEN" \
  -p duplicate-check.json \
  -T application/json \
  http://localhost:5000/api/leads/check-duplicate
```

Expected:
- 95% of requests < 500ms
- No errors
- No database locks

---

## Monitoring Checklist

After deployment, monitor:

- [ ] Duplicate detection rate (should be < 5%)
- [ ] Bulk purchase success rate (should be > 95%)
- [ ] Average bulk purchase processing time
- [ ] Agent violation rate
- [ ] Database query performance
- [ ] API response times
- [ ] Error rates in Sentry

---

## Success Criteria

### Duplicate Prevention
- ✅ Exact duplicates blocked 100%
- ✅ Cooldown period enforced
- ✅ Similar matches show warnings
- ✅ Agent violations tracked
- ✅ No false positives

### Bulk Purchase
- ✅ Preview shows accurate data
- ✅ Discounts calculated correctly
- ✅ Purchases process successfully
- ✅ Agents receive commissions
- ✅ Buyers see purchase history
- ✅ Failed leads handled gracefully

### Performance
- ✅ Duplicate check < 200ms
- ✅ Bulk preview < 2 seconds
- ✅ Bulk purchase < 30 seconds (for 100 leads)
- ✅ No database deadlocks
- ✅ No memory leaks

### Security
- ✅ Authentication required
- ✅ Role-based access enforced
- ✅ Input validation working
- ✅ SQL injection prevented
- ✅ Rate limiting active

---

## Next Steps After Testing

1. ✅ All tests pass locally
2. Commit and push changes
3. Deploy to Render
4. Run migrations on production
5. Test on production
6. Monitor for 24 hours
7. Get user feedback

---

## Support

If you encounter issues:
1. Check backend logs: `backend/logs/combined.log`
2. Check browser console for frontend errors
3. Use Prisma Studio to inspect database
4. Test API endpoints with curl
5. Review error messages carefully

---

**Testing Status:** Ready to test  
**Estimated Testing Time:** 20-30 minutes  
**Required:** Backend and frontend running locally
