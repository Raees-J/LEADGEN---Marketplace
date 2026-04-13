# DigiLead API Documentation

Base URL: `http://localhost:3000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "AGENT",
  "phoneNumber": "+27812345678"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "role": "AGENT",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt-token"
}
```

### Login
**POST** `/auth/login`

Authenticate and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "role": "AGENT"
  },
  "token": "jwt-token"
}
```

---

## Lead Endpoints

### Submit Lead (Agent Only)
**POST** `/leads`

Submit a new lead for verification.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "customerName": "Jane Smith",
  "phoneNumber": "+27823456789",
  "dealershipName": "ABC Motors",
  "email": "jane@example.com",
  "idNumber": "9001015800080",
  "monthlyIncome": 15000,
  "debtAmount": 50000
}
```

**Response:** `201 Created`
```json
{
  "lead": {
    "id": "uuid",
    "agentId": "uuid",
    "customerName": "Jane Smith",
    "phoneNumber": "+27823456789",
    "status": "SUBMITTED",
    "completenessScore": 85,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

### Get My Leads (Agent Only)
**GET** `/leads/my-leads?status=AVAILABLE`

Get all leads submitted by the authenticated agent.

**Query Parameters:**
- `status` (optional): Filter by lead status

**Response:** `200 OK`
```json
{
  "leads": [
    {
      "id": "uuid",
      "customerName": "Jane Smith",
      "status": "AVAILABLE",
      "completenessScore": 85,
      "priceFrozen": 28.50,
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

### Get Available Leads (Buyer Only)
**GET** `/leads/available?minScore=70&maxPrice=30`

Get all leads available for purchase.

**Query Parameters:**
- `minScore` (optional): Minimum completeness score
- `maxPrice` (optional): Maximum price

**Response:** `200 OK`
```json
{
  "leads": [
    {
      "id": "uuid",
      "customerName": "Jane Smith",
      "phoneNumber": "+27823456789",
      "dealershipName": "ABC Motors",
      "completenessScore": 85,
      "priceFrozen": 28.50,
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

### Purchase Lead (Buyer Only)
**POST** `/leads/:leadId/purchase`

Purchase an available lead.

**Response:** `200 OK`
```json
{
  "lead": {
    "id": "uuid",
    "status": "SOLD",
    "buyerId": "uuid",
    "priceFrozen": 28.50
  },
  "message": "Lead purchased successfully"
}
```

### Verify Consent (Admin Only)
**POST** `/leads/:leadId/verify`

Manually verify lead consent.

**Request Body:**
```json
{
  "consented": true
}
```

**Response:** `200 OK`
```json
{
  "lead": {
    "id": "uuid",
    "status": "VERIFIED",
    "consentVerifiedAt": "2024-01-01T10:30:00Z"
  }
}
```

---

## Wallet Endpoints

### Get Balance
**GET** `/wallet/balance`

Get current wallet balance.

**Response:** `200 OK`
```json
{
  "balance": 150.00
}
```

### Add Credits
**POST** `/wallet/credits`

Add credits to wallet.

**Request Body:**
```json
{
  "amount": 100.00
}
```

**Response:** `200 OK`
```json
{
  "balance": 250.00,
  "message": "Credits added successfully"
}
```

### Get Transactions
**GET** `/wallet/transactions`

Get wallet transaction history.

**Response:** `200 OK`
```json
{
  "transactions": [
    {
      "id": "uuid",
      "type": "CREDIT",
      "amount": 100.00,
      "balanceAfter": 250.00,
      "description": "Manual credit addition",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

---

## Feedback Endpoints

### Submit Feedback (Buyer Only)
**POST** `/feedback`

Submit feedback for a purchased lead.

**Request Body:**
```json
{
  "leadId": "uuid",
  "rating": 5,
  "comment": "Excellent lead quality",
  "contactable": true,
  "dataAccurate": true
}
```

**Response:** `201 Created`
```json
{
  "feedback": {
    "id": "uuid",
    "leadId": "uuid",
    "rating": 5,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

### Get Lead Feedback
**GET** `/feedback/:leadId`

Get all feedback for a specific lead.

**Response:** `200 OK`
```json
{
  "feedback": [
    {
      "id": "uuid",
      "rating": 5,
      "comment": "Excellent lead quality",
      "contactable": true,
      "dataAccurate": true,
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

---

## Admin Endpoints

### Get All Users
**GET** `/admin/users?role=AGENT&page=1&limit=50`

Get all users with pagination.

**Query Parameters:**
- `role` (optional): Filter by user role
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "john@example.com",
      "role": "AGENT",
      "firstName": "John",
      "lastName": "Doe",
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 50
}
```

### Toggle User Status
**PATCH** `/admin/users/:userId/toggle`

Activate or deactivate a user account.

**Response:** `200 OK`
```json
{
  "message": "User deactivated"
}
```

### Get All Disputes
**GET** `/admin/disputes`

Get all disputes in the system.

**Response:** `200 OK`
```json
{
  "disputes": [
    {
      "id": "uuid",
      "leadId": "uuid",
      "reason": "Customer not contactable",
      "status": "open",
      "createdAt": "2024-01-01T10:00:00Z",
      "raiser": {
        "id": "uuid",
        "email": "buyer@example.com"
      }
    }
  ]
}
```

### Resolve Dispute
**POST** `/admin/disputes/:disputeId/resolve`

Resolve a dispute.

**Request Body:**
```json
{
  "resolution": "Refund issued to buyer",
  "refund": true
}
```

**Response:** `200 OK`
```json
{
  "dispute": {
    "id": "uuid",
    "status": "resolved",
    "resolution": "Refund issued to buyer",
    "resolvedAt": "2024-01-01T11:00:00Z"
  },
  "message": "Dispute resolved"
}
```

### Get System Stats
**GET** `/admin/stats`

Get system-wide statistics.

**Response:** `200 OK`
```json
{
  "totalUsers": 500,
  "agents": 350,
  "buyers": 145,
  "totalLeads": 2500,
  "totalRevenue": 37500.00,
  "activeDisputes": 5
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "errors": [
    "Email is required",
    "Password must be at least 8 characters"
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "error": "Too many requests from this IP, please try again later."
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limits

- **General**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Lead Submission**: 50 requests per hour
- **Purchase**: 10 requests per minute

---

## Webhooks

### SMS Response Webhook
**POST** `/webhooks/sms/:leadId`

Receives SMS responses from SMS Factory.

**Request Body:**
```json
{
  "from": "+27823456789",
  "message": "YES",
  "reference": "lead-uuid"
}
```

### SMS Delivery Status
**POST** `/webhooks/sms/status`

Receives SMS delivery status updates.

**Request Body:**
```json
{
  "messageId": "msg-uuid",
  "status": "DELIVERED",
  "error": null
}
```

---

## Health Check

### Check API Health
**GET** `/health`

Check API and service health status.

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T10:00:00Z",
  "uptime": 86400,
  "checks": {
    "database": "connected",
    "redis": "connected",
    "sms": "operational"
  }
}
```
