# DigiLead - Master Implementation Plan
## Exclusive Lead Marketplace (Debt Review Focus)

---

## 🎯 PROJECT OVERVIEW

**Product**: DigiLead - Web-based lead marketplace for debt review leads
**Architecture**: Clean Architecture with Zero Trust Security
**MVP Scope**: Debt Review leads only (Future: Multi-product marketplace)

### Core Value Proposition
- Sales Agents submit debt review leads
- SMS consent verification system
- Buyers purchase verified leads using wallet credits
- Performance scoring and dispute resolution
- Commission-based revenue model

---

## 🏗️ CLEAN ARCHITECTURE LAYERS

### 1. Domain Layer (Core Business Logic)
```
/src/domain/
├── entities/
│   ├── Lead.ts
│   ├── User.ts
│   ├── Transaction.ts
│   └── Dispute.ts
├── value-objects/
│   ├── LeadStatus.ts
│   ├── UserRole.ts
│   └── Money.ts
├── repositories/
│   ├── ILeadRepository.ts
│   ├── IUserRepository.ts
│   └── ITransactionRepository.ts
└── services/
    ├── LeadScoringService.ts
    ├── PricingService.ts
    └── ConsentService.ts
```

### 2. Application Layer (Use Cases)
```
/src/application/
├── use-cases/
│   ├── lead/
│   │   ├── SubmitLeadUseCase.ts
│   │   ├── VerifyConsentUseCase.ts
│   │   └── PurchaseLeadUseCase.ts
│   ├── user/
│   │   ├── RegisterAgentUseCase.ts
│   │   └── RegisterBuyerUseCase.ts
│   └── wallet/
│       ├── TopUpWalletUseCase.ts
│       └── DeductCreditsUseCase.ts
├── dto/
└── interfaces/
    ├── ISMSService.ts
    ├── IPaymentService.ts
    └── INotificationService.ts
```

### 3. Infrastructure Layer (External Dependencies)
```
/src/infrastructure/
├── database/
│   ├── repositories/
│   ├── migrations/
│   └── seeds/
├── external-services/
│   ├── SMSService.ts
│   ├── PaymentGateway.ts
│   └── EmailService.ts
├── security/
│   ├── AuthMiddleware.ts
│   ├── RateLimiter.ts
│   └── InputValidator.ts
└── monitoring/
    ├── Logger.ts
    └── HealthCheck.ts
```

### 4. Presentation Layer (API/UI)
```
/src/presentation/
├── api/
│   ├── controllers/
│   ├── middleware/
│   └── routes/
├── web/
│   ├── components/
│   ├── pages/
│   └── hooks/
└── dto/
```

---

## 🔐 SECURITY ARCHITECTURE (Zero Trust)

### Authentication & Authorization
- **OAuth2/OpenID Connect** via Auth0/Clerk
- **Multi-Factor Authentication** (SMS-based OTP)
- **Role-Based Access Control** (Agent, Buyer, Admin)
- **JWT Token Validation** with refresh mechanism

### Data Protection
- **Encryption at Rest**: AES-256 for sensitive data
- **Encryption in Transit**: TLS 1.3 minimum
- **Input Validation**: Whitelist approach with Joi/Zod
- **Rate Limiting**: 100 requests/minute per user
- **POPIA Compliance**: Data retention and deletion policies

### Security Middleware Stack
```typescript
// Security middleware order
app.use(helmet()); // Security headers
app.use(rateLimiter); // Rate limiting
app.use(cors(corsOptions)); // CORS policy
app.use(inputValidator); // Input sanitization
app.use(authMiddleware); // JWT validation
app.use(rbacMiddleware); // Role-based access
```

---

## 📊 DATABASE SCHEMA (Multi-Tenant)

### Core Tables
```sql
-- Users table with role-based access
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    role user_role NOT NULL,
    company_id UUID, -- For multi-tenancy
    created_at TIMESTAMP DEFAULT NOW()
);

-- Leads with completeness scoring
CREATE TABLE leads (
    id UUID PRIMARY KEY,
    agent_id UUID REFERENCES users(id),
    buyer_id UUID REFERENCES users(id),
    status lead_status NOT NULL DEFAULT 'submitted',
    completeness_score INTEGER DEFAULT 0,
    price_frozen DECIMAL(10,2),
    consent_verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Wallet system with transaction ledger
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type transaction_type NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    reference VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Row-Level Security (RLS)
```sql
-- Enable RLS for multi-tenancy
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their company's data
CREATE POLICY company_isolation ON leads
    FOR ALL TO authenticated_users
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = leads.agent_id 
            AND users.company_id = current_user_company_id()
        )
    );
```

---

## 🔄 LEAD LIFECYCLE STATE MACHINE

```typescript
enum LeadStatus {
    SUBMITTED = 'submitted',
    PENDING_VERIFICATION = 'pending_verification',
    VERIFIED = 'verified',
    REJECTED = 'rejected',
    AVAILABLE = 'available',
    RESERVED = 'reserved',
    SOLD = 'sold',
    DISPUTED = 'disputed',
    CLOSED = 'closed'
}

// State transitions with business rules
const VALID_TRANSITIONS = {
    [LeadStatus.SUBMITTED]: [LeadStatus.PENDING_VERIFICATION],
    [LeadStatus.PENDING_VERIFICATION]: [LeadStatus.VERIFIED, LeadStatus.REJECTED],
    [LeadStatus.VERIFIED]: [LeadStatus.AVAILABLE],
    [LeadStatus.AVAILABLE]: [LeadStatus.RESERVED],
    [LeadStatus.RESERVED]: [LeadStatus.SOLD, LeadStatus.AVAILABLE],
    [LeadStatus.SOLD]: [LeadStatus.DISPUTED, LeadStatus.CLOSED],
    [LeadStatus.DISPUTED]: [LeadStatus.CLOSED]
};
```

---

## 💰 DYNAMIC PRICING ENGINE

```typescript
interface PricingRule {
    completenessThreshold: number;
    basePrice: number;
    leadType: 'standard' | 'enhanced' | 'premium';
}

const PRICING_TIERS: PricingRule[] = [
    { completenessThreshold: 0, basePrice: 20, leadType: 'standard' },
    { completenessThreshold: 50, basePrice: 25, leadType: 'enhanced' },
    { completenessThreshold: 80, basePrice: 30, leadType: 'premium' }
];

class PricingService {
    calculatePrice(lead: Lead): number {
        const tier = PRICING_TIERS
            .reverse()
            .find(rule => lead.completenessScore >= rule.completenessThreshold);
        
        return tier?.basePrice || PRICING_TIERS[0].basePrice;
    }
}
```

---

## 📱 SMS CONSENT VERIFICATION FLOW

```typescript
class ConsentService {
    async sendConsentSMS(lead: Lead): Promise<void> {
        const message = `Hi ${lead.customerName}, you recently applied for vehicle finance with ${lead.dealershipName}. Would you like to be contacted by a registered debt review provider for assistance? Reply YES to consent. Reply NO to decline.`;
        
        await this.smsService.send({
            to: lead.phoneNumber,
            message,
            webhookUrl: `/webhooks/sms/${lead.id}`
        });
        
        // Set expiry timer (48 hours)
        await this.scheduleExpiry(lead.id, 48 * 60 * 60 * 1000);
    }
    
    async handleSMSResponse(leadId: string, response: string): Promise<void> {
        const lead = await this.leadRepository.findById(leadId);
        
        if (response.toUpperCase().includes('YES')) {
            await this.leadRepository.updateStatus(leadId, LeadStatus.VERIFIED);
        } else if (response.toUpperCase().includes('NO')) {
            await this.leadRepository.updateStatus(leadId, LeadStatus.REJECTED);
        }
    }
}
```

---

## 🛡️ OBSERVABILITY & MONITORING

### Structured Logging
```typescript
import winston from 'winston';

const logger = winston.createLogger({
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { service: 'digilead-api' },
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});
```

### Health Check Endpoints
```typescript
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'connected',
        sms_service: 'operational',
        payment_gateway: 'operational'
    });
});
```

### Performance Tracing Middleware
```typescript
const tracingMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        logger.info('Request completed', {
            method: req.method,
            url: req.url,
            statusCode: res.statusCode,
            duration,
            userAgent: req.get('User-Agent')
        });
    });
    
    next();
};
```

---

## 🚀 IMPLEMENTATION ROADMAP

### Phase 1: Walking Skeleton (Week 1)
**Goal**: End-to-end request flow through all layers

**Deliverables**:
- [ ] Basic project structure with Clean Architecture
- [ ] Database connection and migrations
- [ ] Auth0 integration
- [ ] Simple lead submission endpoint
- [ ] SMS service integration (test mode)
- [ ] Basic React frontend
- [ ] CI/CD pipeline setup

**Success Criteria**: A lead can be submitted → SMS sent → response logged → status updated

### Phase 2: Identity & Data Foundation (Week 2)
**Goal**: Secure authentication and robust data layer

**Deliverables**:
- [ ] Complete user registration flows (Agent, Buyer, Admin)
- [ ] Role-based access control
- [ ] Database schema with RLS
- [ ] Wallet system implementation
- [ ] Input validation and sanitization
- [ ] Audit logging system

**Success Criteria**: Users can register, authenticate, and perform role-specific actions securely

### Phase 3: API Contract & Core Features (Week 3)
**Goal**: Complete API specification and core business logic

**Deliverables**:
- [ ] OpenAPI specification
- [ ] Lead lifecycle state machine
- [ ] Dynamic pricing engine
- [ ] SMS consent verification flow
- [ ] Purchase and reservation system
- [ ] Basic dispute handling

**Success Criteria**: Complete lead journey from submission to purchase

### Phase 4: Frontend & User Experience (Week 4)
**Goal**: Complete user interfaces for all roles

**Deliverables**:
- [ ] Agent dashboard and lead submission
- [ ] Buyer marketplace and purchase flow
- [ ] Admin panel for user and dispute management
- [ ] Responsive design
- [ ] Real-time notifications
- [ ] Error handling and loading states

**Success Criteria**: All user roles can complete their primary workflows

### Phase 5: Advanced Features & Polish (Week 5-6)
**Goal**: Scoring systems, analytics, and production readiness

**Deliverables**:
- [ ] Agent and buyer scoring systems
- [ ] Commission tier calculations
- [ ] Analytics dashboard
- [ ] Performance monitoring
- [ ] Load testing and optimization
- [ ] Security audit and penetration testing

**Success Criteria**: System handles production load with full feature set

---

## 🔧 TECHNOLOGY STACK

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with Helmet security
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Auth0 or Clerk
- **Queue**: Redis with Bull for background jobs
- **Caching**: Redis for session and data caching

### Frontend
- **Framework**: Next.js 14 with TypeScript
- **UI Library**: Tailwind CSS + Shadcn/ui
- **State Management**: TanStack Query + Zustand
- **Forms**: React Hook Form + Zod validation

### Infrastructure
- **Hosting**: Vercel (Frontend) + Railway/Render (Backend)
- **Database**: Supabase or Neon PostgreSQL
- **SMS Service**: Twilio or AWS SNS
- **Payment**: Stripe or PayFast
- **Monitoring**: Sentry + Datadog
- **CI/CD**: GitHub Actions

### Security
- **WAF**: Cloudflare
- **Secrets**: Environment variables + Vault
- **SSL**: Let's Encrypt with automatic renewal
- **Backup**: Automated daily database backups

---

## 📋 DEVELOPMENT CHECKLIST

### Security Checklist
- [ ] OAuth2/OpenID Connect implementation
- [ ] Rate limiting (100 req/min per user)
- [ ] Input validation with whitelist approach
- [ ] AES-256 encryption for sensitive data
- [ ] TLS 1.3 for all communications
- [ ] CORS policy configuration
- [ ] SQL injection prevention
- [ ] XSS protection headers
- [ ] CSRF token implementation
- [ ] Audit logging for all actions

### Performance Checklist
- [ ] Database indexing strategy
- [ ] Query optimization
- [ ] Caching layer implementation
- [ ] CDN for static assets
- [ ] Image optimization
- [ ] Bundle size optimization
- [ ] Lazy loading implementation
- [ ] Connection pooling
- [ ] Background job processing
- [ ] Load testing completed

### Compliance Checklist
- [ ] POPIA compliance implementation
- [ ] Data retention policies
- [ ] User data deletion capability
- [ ] Consent management system
- [ ] Audit trail for all transactions
- [ ] Secure data export functionality
- [ ] Privacy policy integration
- [ ] Terms of service acceptance
- [ ] Cookie consent management
- [ ] Data breach notification system

---

## 🎯 SUCCESS METRICS

### Technical Metrics
- **Uptime**: 99.9% availability
- **Response Time**: < 200ms for API calls
- **Database Performance**: < 50ms query time
- **Security**: Zero critical vulnerabilities
- **Test Coverage**: > 80% code coverage

### Business Metrics
- **Lead Verification Rate**: > 70%
- **Purchase Conversion**: > 60% of verified leads sold
- **User Satisfaction**: > 4.5/5 rating
- **Dispute Resolution**: < 24 hours average
- **Revenue Growth**: 20% month-over-month

---

## 🚨 RISK MITIGATION

### Technical Risks
- **SMS Service Downtime**: Implement circuit breaker pattern
- **Payment Gateway Issues**: Multiple payment provider fallback
- **Database Failures**: Automated backups + read replicas
- **Security Breaches**: Regular security audits + monitoring

### Business Risks
- **Fraud Prevention**: Duplicate detection + pattern analysis
- **Compliance Issues**: Legal review + audit trails
- **Scalability**: Load testing + auto-scaling infrastructure
- **Data Quality**: Validation rules + scoring systems

---

This master plan provides a comprehensive roadmap for building DigiLead as a production-ready, secure, and scalable lead marketplace following enterprise-grade architecture principles.