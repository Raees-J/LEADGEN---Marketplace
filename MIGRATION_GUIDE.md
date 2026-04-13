# Database Migration Guide

## New Features Added
1. Bulk Lead Purchase System
2. Duplicate Prevention System

## Step-by-Step Migration

### Step 1: Stop Running Servers
```bash
# Stop backend if running
# Ctrl+C in the terminal running backend

# Stop frontend if running  
# Ctrl+C in the terminal running frontend
```

### Step 2: Run Database Migration
```bash
cd backend

# Create and apply migration
npx prisma migrate dev --name add_bulk_purchase_and_duplicate_prevention

# This will:
# - Create migration files
# - Apply changes to database
# - Generate Prisma Client
```

### Step 3: Verify Migration
```bash
# Check migration was created
ls prisma/migrations/

# You should see a new folder with timestamp and name:
# 20260411XXXXXX_add_bulk_purchase_and_duplicate_prevention/
```

### Step 4: Generate Prisma Client
```bash
# Regenerate Prisma Client with new models
npx prisma generate
```

### Step 5: Verify TypeScript Compilation
```bash
# Build backend to check for errors
npm run build

# If successful, you should see:
# ✓ Compiled successfully
```

### Step 6: Restart Backend
```bash
# Start backend in development mode
npm run dev

# Should see:
# 🚀 DigiLead API running on port 5000
```

### Step 7: Restart Frontend
```bash
cd ../frontend

# Start frontend
npm run dev

# Should see:
# ✓ Ready in X.Xs
# - Local: http://localhost:3001
```

### Step 8: Test New Features

#### Test Duplicate Detection
1. Go to http://localhost:3001/leads/submit
2. Submit a lead with phone: 082-123-4567
3. Try to submit the same phone number again
4. Should see duplicate warning

#### Test Bulk Purchase
1. Login as a buyer
2. Go to http://localhost:3001/leads/bulk-purchase
3. Set filters and click "Preview Purchase"
4. Should see matching leads and discount calculation

## New Database Tables

### BulkPurchase
Stores bulk purchase transactions with discount information.

### BulkPurchaseLead
Individual lead records within a bulk purchase.

### DuplicateCheck
Tracks phone numbers with cooldown periods.

### AgentViolation
Records duplicate submission attempts and penalties.

## New Indexes Added

### Lead Table
- `province` - For geographic filtering
- `city` - For location-based searches

### Optimized Queries
- Bulk purchase filtering
- Duplicate phone number lookups
- Agent violation tracking

## Rollback (If Needed)

If something goes wrong, you can rollback:

```bash
cd backend

# View migration history
npx prisma migrate status

# Rollback last migration
npx prisma migrate resolve --rolled-back 20260411XXXXXX_add_bulk_purchase_and_duplicate_prevention

# Or reset database (WARNING: Deletes all data)
npx prisma migrate reset
```

## Production Deployment

### For Render Deployment

1. **Commit and Push Changes**
```bash
git add .
git commit -m "Add bulk purchase and duplicate prevention features"
git push origin main
```

2. **Render Auto-Deploys**
Render will automatically:
- Pull latest code
- Install dependencies
- Build application
- Restart services

3. **Run Migration on Production**
```bash
# Option A: Via Render Shell
# Go to Render Dashboard → Backend Service → Shell
npx prisma migrate deploy

# Option B: Via Local Connection
# Set DATABASE_URL to production
npx prisma migrate deploy
```

4. **Verify Production**
- Check backend logs in Render
- Test API endpoints
- Verify database tables created

## Troubleshooting

### Error: "Migration failed"
```bash
# Check database connection
npx prisma db pull

# If connection works, try:
npx prisma migrate resolve --applied 20260411XXXXXX_add_bulk_purchase_and_duplicate_prevention
npx prisma generate
```

### Error: "Type errors after migration"
```bash
# Regenerate Prisma Client
npx prisma generate

# Clear TypeScript cache
rm -rf node_modules/.cache
npm run build
```

### Error: "Cannot find module"
```bash
# Reinstall dependencies
npm install

# Rebuild
npm run build
```

### Error: "Port already in use"
```bash
# Kill process on port 5000 (backend)
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env
PORT=5001
```

## Verification Checklist

After migration, verify:

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can submit a lead
- [ ] Duplicate detection works
- [ ] Can preview bulk purchase
- [ ] Can view bulk purchase history
- [ ] No TypeScript errors
- [ ] No console errors in browser
- [ ] Database tables created:
  - [ ] BulkPurchase
  - [ ] BulkPurchaseLead
  - [ ] DuplicateCheck
  - [ ] AgentViolation

## Database Schema Changes

### New Models
```prisma
model BulkPurchase {
  id              String
  buyerId         String
  totalLeads      Int
  totalAmount     Decimal
  discountPercent Decimal
  discountAmount  Decimal
  finalAmount     Decimal
  filters         Json
  status          String
  processedLeads  Int
  failedLeads     Int
  errorMessage    String?
  createdAt       DateTime
  completedAt     DateTime?
  
  buyer User
  leads BulkPurchaseLead[]
}

model BulkPurchaseLead {
  id             String
  bulkPurchaseId String
  leadId         String
  price          Decimal
  status         String
  errorMessage   String?
  createdAt      DateTime
  
  bulkPurchase BulkPurchase
  lead         Lead
}

model DuplicateCheck {
  id              String
  phoneNumber     String
  phoneNumberHash String
  customerName    String
  agentId         String
  leadId          String?
  dealershipName  String
  status          String
  expiresAt       DateTime
  createdAt       DateTime
}

model AgentViolation {
  id             String
  agentId        String
  type           String
  severity       String
  description    String
  leadId         String?
  phoneNumber    String?
  penaltyApplied Boolean
  penaltyPoints  Int
  createdAt      DateTime
}
```

### Updated Models
```prisma
model User {
  // ... existing fields
  bulkPurchases BulkPurchase[]  // NEW
}

model Lead {
  // ... existing fields
  bulkPurchaseLeads BulkPurchaseLead[]  // NEW
  
  // NEW INDEXES
  @@index([province])
  @@index([city])
}
```

## Support

If you encounter issues:
1. Check the error message carefully
2. Review the troubleshooting section above
3. Check Prisma documentation: https://www.prisma.io/docs
4. Check backend logs for detailed errors

## Next Steps After Migration

1. Test all features locally
2. Run end-to-end tests
3. Deploy to production
4. Monitor for errors
5. Test production deployment

---

**Migration Status:** Ready to run  
**Estimated Time:** 5-10 minutes  
**Risk Level:** Low (non-destructive, adds new tables)
