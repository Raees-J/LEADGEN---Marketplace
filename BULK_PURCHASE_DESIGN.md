# Bulk Lead Purchase Feature Design

## Overview
Allow buyers to purchase multiple leads at once with filters, volume discounts, and batch processing.

## Business Logic

### Bulk Purchase Tiers & Discounts
```
5-9 leads:    5% discount
10-24 leads:  10% discount
25-49 leads:  15% discount
50-99 leads:  20% discount
100+ leads:   25% discount
```

### Bulk Purchase Filters
- Minimum completeness score (e.g., 70%+)
- Maximum price per lead
- Dealership name (specific or multiple)
- Province/City
- Date range (leads submitted in last X days)
- Quality score range
- Vehicle interest (yes/no)
- Income range
- Credit score range

## Database Schema

### BulkPurchase Model
```prisma
model BulkPurchase {
  id              String   @id @default(uuid())
  buyerId         String
  totalLeads      Int
  totalAmount     Decimal  @db.Decimal(10, 2)
  discountPercent Decimal  @db.Decimal(5, 2)
  discountAmount  Decimal  @db.Decimal(10, 2)
  finalAmount     Decimal  @db.Decimal(10, 2)
  filters         Json     // Store filter criteria
  status          String   @default("PENDING") // PENDING, PROCESSING, COMPLETED, FAILED
  processedLeads  Int      @default(0)
  failedLeads     Int      @default(0)
  createdAt       DateTime @default(now())
  completedAt     DateTime?
  
  buyer           User     @relation(fields: [buyerId], references: [id])
  leads           BulkPurchaseLead[]
}

model BulkPurchaseLead {
  id              String        @id @default(uuid())
  bulkPurchaseId  String
  leadId          String
  price           Decimal       @db.Decimal(10, 2)
  status          String        @default("PENDING") // PENDING, SUCCESS, FAILED
  errorMessage    String?
  createdAt       DateTime      @default(now())
  
  bulkPurchase    BulkPurchase  @relation(fields: [bulkPurchaseId], references: [id])
  lead            Lead          @relation(fields: [leadId], references: [id])
}
```

## API Endpoints

### 1. Preview Bulk Purchase
```
POST /api/leads/bulk/preview
Body: { filters, limit }
Response: {
  matchingLeads: number,
  totalPrice: number,
  discount: { percent, amount },
  finalPrice: number,
  leads: Lead[] (sample)
}
```

### 2. Execute Bulk Purchase
```
POST /api/leads/bulk/purchase
Body: { filters, limit }
Response: {
  bulkPurchaseId: string,
  status: string,
  message: string
}
```

### 3. Get Bulk Purchase Status
```
GET /api/leads/bulk/:bulkPurchaseId
Response: {
  id, status, totalLeads, processedLeads, 
  failedLeads, totalAmount, finalAmount
}
```

### 4. Get Bulk Purchase History
```
GET /api/leads/bulk/history
Response: { bulkPurchases: BulkPurchase[] }
```

## UI Components

### 1. Bulk Purchase Page (`/leads/bulk-purchase`)
- Filter panel (left sidebar)
- Preview panel (center)
- Summary card (right sidebar)
- Purchase button

### 2. Bulk Purchase History Page (`/leads/bulk-history`)
- Table of past bulk purchases
- Status indicators
- Download CSV option
- View details modal

## Example Data

### Sample Bulk Purchase Record
```json
{
  "id": "bulk_123",
  "buyerId": "buyer_456",
  "totalLeads": 25,
  "totalAmount": 2500.00,
  "discountPercent": 15.00,
  "discountAmount": 375.00,
  "finalAmount": 2125.00,
  "filters": {
    "minScore": 70,
    "maxPrice": 150,
    "provinces": ["Gauteng", "Western Cape"],
    "vehicleInterest": true,
    "minIncome": 15000
  },
  "status": "COMPLETED",
  "processedLeads": 25,
  "failedLeads": 0,
  "createdAt": "2026-04-10T10:00:00Z",
  "completedAt": "2026-04-10T10:02:15Z"
}
```

### Sample Filter Options
```json
{
  "minScore": 70,
  "maxPrice": 150,
  "provinces": ["Gauteng", "Western Cape", "KwaZulu-Natal"],
  "cities": ["Johannesburg", "Cape Town", "Durban"],
  "dealerships": ["AutoTrader Motors", "Cars.co.za Dealers"],
  "vehicleInterest": true,
  "minIncome": 15000,
  "maxIncome": 50000,
  "minCreditScore": 600,
  "employmentStatus": ["EMPLOYED", "SELF_EMPLOYED"],
  "ageRange": { "min": 25, "max": 55 },
  "submittedWithin": 7 // days
}
```

## Processing Flow

1. **Preview Phase**
   - Apply filters to available leads
   - Calculate total price
   - Apply volume discount
   - Show sample leads (first 10)
   - Display summary

2. **Purchase Phase**
   - Create BulkPurchase record
   - Check wallet balance
   - Reserve all matching leads
   - Process each lead purchase
   - Update BulkPurchase status
   - Send notifications

3. **Post-Purchase**
   - Generate CSV export
   - Send email with lead details
   - Update buyer statistics
   - Credit agents for sold leads

## Benefits

### For Buyers
- Save time (one transaction vs many)
- Volume discounts (up to 25% off)
- Better filtering options
- Batch processing
- CSV export of all purchased leads

### For Platform
- Higher transaction values
- Increased buyer satisfaction
- Better inventory turnover
- Predictable revenue

### For Agents
- Faster lead sales
- Bulk notifications
- Higher volume potential

## Implementation Priority

1. ✅ Database schema migration
2. ✅ Backend service logic
3. ✅ API endpoints
4. ✅ Frontend UI components
5. ✅ Testing with sample data
6. ⏳ Email notifications
7. ⏳ CSV export functionality
