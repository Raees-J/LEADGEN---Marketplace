# Bulk Purchase Sample Data

## Example 1: Small Bulk Purchase (10 leads)

### Request
```json
{
  "minScore": 70,
  "maxPrice": 150,
  "provinces": ["Gauteng"],
  "vehicleInterest": true,
  "limit": 10
}
```

### Preview Response
```json
{
  "matchingLeads": 10,
  "totalPrice": 1200.00,
  "discount": {
    "percent": 10,
    "amount": 120.00
  },
  "finalPrice": 1080.00,
  "leads": [
    {
      "id": "lead_001",
      "customerName": "Thabo Mbeki",
      "phoneNumber": "+27821234567",
      "dealershipName": "AutoTrader Motors",
      "province": "Gauteng",
      "city": "Johannesburg",
      "completenessScore": 85,
      "qualityScore": 82,
      "priceFrozen": 125.00,
      "vehicleInterest": true,
      "monthlyIncome": 25000,
      "creditScore": 680,
      "createdAt": "2026-04-09T10:30:00Z"
    },
    {
      "id": "lead_002",
      "customerName": "Sipho Ndlovu",
      "phoneNumber": "+27829876543",
      "dealershipName": "Cars.co.za Dealers",
      "province": "Gauteng",
      "city": "Pretoria",
      "completenessScore": 78,
      "qualityScore": 75,
      "priceFrozen": 110.00,
      "vehicleInterest": true,
      "monthlyIncome": 18000,
      "creditScore": 620,
      "createdAt": "2026-04-09T11:15:00Z"
    }
    // ... 8 more leads
  ]
}
```

### Bulk Purchase Record (After Execution)
```json
{
  "id": "bulk_abc123",
  "buyerId": "buyer_xyz789",
  "totalLeads": 10,
  "totalAmount": 1200.00,
  "discountPercent": 10.00,
  "discountAmount": 120.00,
  "finalAmount": 1080.00,
  "filters": {
    "minScore": 70,
    "maxPrice": 150,
    "provinces": ["Gauteng"],
    "vehicleInterest": true,
    "limit": 10
  },
  "status": "COMPLETED",
  "processedLeads": 10,
  "failedLeads": 0,
  "createdAt": "2026-04-10T14:20:00Z",
  "completedAt": "2026-04-10T14:20:45Z"
}
```

## Example 2: Medium Bulk Purchase (25 leads)

### Request
```json
{
  "minScore": 75,
  "maxPrice": 180,
  "provinces": ["Gauteng", "Western Cape"],
  "minIncome": 20000,
  "minCreditScore": 650,
  "submittedWithin": 7,
  "limit": 25
}
```

### Preview Response
```json
{
  "matchingLeads": 25,
  "totalPrice": 3750.00,
  "discount": {
    "percent": 15,
    "amount": 562.50
  },
  "finalPrice": 3187.50,
  "leads": [
    {
      "id": "lead_101",
      "customerName": "Nomsa Dlamini",
      "phoneNumber": "+27831234567",
      "dealershipName": "Premium Auto Sales",
      "province": "Gauteng",
      "city": "Sandton",
      "completenessScore": 92,
      "qualityScore": 90,
      "priceFrozen": 165.00,
      "vehicleInterest": true,
      "monthlyIncome": 45000,
      "creditScore": 720,
      "createdAt": "2026-04-08T09:00:00Z"
    },
    {
      "id": "lead_102",
      "customerName": "Johan van der Merwe",
      "phoneNumber": "+27829876543",
      "dealershipName": "Cape Town Motors",
      "province": "Western Cape",
      "city": "Cape Town",
      "completenessScore": 88,
      "qualityScore": 85,
      "priceFrozen": 155.00,
      "vehicleInterest": true,
      "monthlyIncome": 38000,
      "creditScore": 695,
      "createdAt": "2026-04-08T10:30:00Z"
    }
    // ... 23 more leads
  ]
}
```

### Bulk Purchase Record
```json
{
  "id": "bulk_def456",
  "buyerId": "buyer_xyz789",
  "totalLeads": 25,
  "totalAmount": 3750.00,
  "discountPercent": 15.00,
  "discountAmount": 562.50,
  "finalAmount": 3187.50,
  "filters": {
    "minScore": 75,
    "maxPrice": 180,
    "provinces": ["Gauteng", "Western Cape"],
    "minIncome": 20000,
    "minCreditScore": 650,
    "submittedWithin": 7,
    "limit": 25
  },
  "status": "COMPLETED",
  "processedLeads": 25,
  "failedLeads": 0,
  "createdAt": "2026-04-10T15:00:00Z",
  "completedAt": "2026-04-10T15:01:30Z"
}
```

## Example 3: Large Bulk Purchase (100 leads)

### Request
```json
{
  "minScore": 70,
  "maxPrice": 200,
  "provinces": ["Gauteng", "Western Cape", "KwaZulu-Natal"],
  "vehicleInterest": true,
  "minIncome": 15000,
  "employmentStatus": ["EMPLOYED", "SELF_EMPLOYED"],
  "submittedWithin": 14,
  "limit": 100
}
```

### Preview Response
```json
{
  "matchingLeads": 100,
  "totalPrice": 14500.00,
  "discount": {
    "percent": 25,
    "amount": 3625.00
  },
  "finalPrice": 10875.00,
  "leads": [
    {
      "id": "lead_201",
      "customerName": "Zanele Khumalo",
      "phoneNumber": "+27841234567",
      "dealershipName": "Durban Auto Hub",
      "province": "KwaZulu-Natal",
      "city": "Durban",
      "completenessScore": 95,
      "qualityScore": 93,
      "priceFrozen": 175.00,
      "vehicleInterest": true,
      "monthlyIncome": 52000,
      "creditScore": 750,
      "employmentStatus": "EMPLOYED",
      "createdAt": "2026-04-05T08:00:00Z"
    }
    // ... 99 more leads
  ]
}
```

### Bulk Purchase Record
```json
{
  "id": "bulk_ghi789",
  "buyerId": "buyer_xyz789",
  "totalLeads": 100,
  "totalAmount": 14500.00,
  "discountPercent": 25.00,
  "discountAmount": 3625.00,
  "finalAmount": 10875.00,
  "filters": {
    "minScore": 70,
    "maxPrice": 200,
    "provinces": ["Gauteng", "Western Cape", "KwaZulu-Natal"],
    "vehicleInterest": true,
    "minIncome": 15000,
    "employmentStatus": ["EMPLOYED", "SELF_EMPLOYED"],
    "submittedWithin": 14,
    "limit": 100
  },
  "status": "COMPLETED",
  "processedLeads": 98,
  "failedLeads": 2,
  "createdAt": "2026-04-10T16:00:00Z",
  "completedAt": "2026-04-10T16:03:15Z"
}
```

## Example 4: Bulk Purchase with Partial Failure

### Bulk Purchase Record
```json
{
  "id": "bulk_jkl012",
  "buyerId": "buyer_abc456",
  "totalLeads": 50,
  "totalAmount": 7000.00,
  "discountPercent": 20.00,
  "discountAmount": 1400.00,
  "finalAmount": 5600.00,
  "filters": {
    "minScore": 80,
    "maxPrice": 160,
    "provinces": ["Gauteng"],
    "limit": 50
  },
  "status": "COMPLETED",
  "processedLeads": 47,
  "failedLeads": 3,
  "errorMessage": "3 leads were already purchased by another buyer during processing",
  "createdAt": "2026-04-10T17:00:00Z",
  "completedAt": "2026-04-10T17:02:00Z"
}
```

### Individual Lead Records
```json
[
  {
    "id": "bpl_001",
    "bulkPurchaseId": "bulk_jkl012",
    "leadId": "lead_301",
    "price": 140.00,
    "status": "SUCCESS",
    "createdAt": "2026-04-10T17:00:15Z"
  },
  {
    "id": "bpl_002",
    "bulkPurchaseId": "bulk_jkl012",
    "leadId": "lead_302",
    "price": 145.00,
    "status": "SUCCESS",
    "createdAt": "2026-04-10T17:00:16Z"
  },
  {
    "id": "bpl_003",
    "bulkPurchaseId": "bulk_jkl012",
    "leadId": "lead_303",
    "price": 150.00,
    "status": "FAILED",
    "errorMessage": "Lead already purchased",
    "createdAt": "2026-04-10T17:00:17Z"
  }
  // ... more records
]
```

## Wallet Transactions

### Buyer Debit Transaction
```json
{
  "id": "txn_001",
  "userId": "buyer_xyz789",
  "type": "DEBIT",
  "amount": 10875.00,
  "balanceAfter": 15000.00,
  "reference": "bulk_ghi789",
  "description": "Bulk purchase of 100 leads",
  "status": "COMPLETED",
  "metadata": {
    "bulkPurchaseId": "bulk_ghi789",
    "totalLeads": 100,
    "discountApplied": 3625.00
  },
  "createdAt": "2026-04-10T16:00:05Z"
}
```

### Agent Credit Transactions (Aggregated)
```json
{
  "id": "txn_002",
  "userId": "agent_001",
  "type": "COMMISSION",
  "amount": 2125.50,
  "balanceAfter": 8500.00,
  "reference": "bulk_ghi789",
  "description": "Bulk sale commission for 15 leads",
  "status": "COMPLETED",
  "metadata": {
    "bulkPurchaseId": "bulk_ghi789",
    "leadsCount": 15,
    "averagePrice": 145.00
  },
  "createdAt": "2026-04-10T16:03:10Z"
}
```

## Notifications

### Buyer Notification
```json
{
  "id": "notif_001",
  "userId": "buyer_xyz789",
  "type": "BULK_PURCHASE_COMPLETE",
  "title": "Bulk Purchase Complete",
  "message": "Successfully purchased 98 leads. 2 leads failed.",
  "read": false,
  "data": {
    "bulkPurchaseId": "bulk_ghi789",
    "totalLeads": 100,
    "processedLeads": 98,
    "failedLeads": 2,
    "finalAmount": 10875.00
  },
  "createdAt": "2026-04-10T16:03:15Z"
}
```

### Agent Notification
```json
{
  "id": "notif_002",
  "userId": "agent_001",
  "type": "BULK_SALE",
  "title": "Bulk Sale Commission",
  "message": "Your leads were included in a bulk purchase. R2125.50 credited to your wallet.",
  "read": false,
  "data": {
    "bulkPurchaseId": "bulk_ghi789",
    "leadsCount": 15,
    "commission": 2125.50
  },
  "createdAt": "2026-04-10T16:03:10Z"
}
```

## Discount Calculation Examples

| Leads | Subtotal | Discount % | Discount Amount | Final Price | Savings |
|-------|----------|------------|-----------------|-------------|---------|
| 3     | R360     | 0%         | R0              | R360        | R0      |
| 5     | R600     | 5%         | R30             | R570        | R30     |
| 10    | R1,200   | 10%        | R120            | R1,080      | R120    |
| 25    | R3,750   | 15%        | R562.50         | R3,187.50   | R562.50 |
| 50    | R7,000   | 20%        | R1,400          | R5,600      | R1,400  |
| 100   | R14,500  | 25%        | R3,625          | R10,875     | R3,625  |
| 200   | R29,000  | 25%        | R7,250          | R21,750     | R7,250  |

## Filter Combinations

### High-Quality Leads Only
```json
{
  "minScore": 85,
  "minCreditScore": 700,
  "minIncome": 30000,
  "vehicleInterest": true,
  "employmentStatus": ["EMPLOYED"],
  "limit": 20
}
```

### Budget-Friendly Bulk
```json
{
  "minScore": 65,
  "maxPrice": 100,
  "submittedWithin": 3,
  "limit": 100
}
```

### Geographic Focus
```json
{
  "provinces": ["Gauteng"],
  "cities": ["Johannesburg", "Pretoria", "Sandton"],
  "minScore": 70,
  "limit": 50
}
```

### Vehicle Finance Specific
```json
{
  "vehicleInterest": true,
  "minIncome": 20000,
  "minCreditScore": 650,
  "employmentStatus": ["EMPLOYED", "SELF_EMPLOYED"],
  "provinces": ["Gauteng", "Western Cape"],
  "limit": 75
}
```
