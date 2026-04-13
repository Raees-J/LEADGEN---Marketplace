# DigiLead Technical Architecture

## 🏗️ CLEAN ARCHITECTURE IMPLEMENTATION

### Domain Layer - Core Business Entities

```typescript
// src/domain/entities/Lead.ts
export class Lead {
    constructor(
        public readonly id: LeadId,
        public readonly agentId: UserId,
        public readonly customerName: string,
        public readonly phoneNumber: PhoneNumber,
        public readonly dealershipName: string,
        private _status: LeadStatus,
        private _completenessScore: number,
        private _priceFrozen?: Money
    ) {}

    get status(): LeadStatus { return this._status; }
    get completenessScore(): number { return this._completenessScore; }
    get priceFrozen(): Money | undefined { return this._priceFrozen; }

    // Business logic methods
    public verifyConsent(): void {
        if (this._status !== LeadStatus.PENDING_VERIFICATION) {
            throw new InvalidLeadStateError('Lead must be pending verification');
        }
        this._status = LeadStatus.VERIFIED;
    }

    public freezePrice(price: Money): void {
        if (this._priceFrozen) {
            throw new BusinessRuleError('Price already frozen');
        }
        this._priceFrozen = price;
    }

    public canBePurchased(): boolean {
        return this._status === LeadStatus.AVAILABLE;
    }
}
```

### Application Layer - Use Cases & Services

```typescript
// src/application/use-cases/lead/SubmitLeadUseCase.ts
export class SubmitLeadUseCase {
    constructor(
        private leadRepository: ILeadRepository,
        private smsService: ISMSService,
        private scoringService: LeadScoringService
    ) {}

    async execute(command: SubmitLeadCommand): Promise<LeadDto> {
        // 1. Validate input data
        const validationResult = this.validateLeadData(command);
        if (!validationResult.isValid) {
            throw new ValidationError(validationResult.errors);
        }

        // 2. Calculate completeness score
        const completenessScore = this.scoringService.calculateCompleteness(command);

        // 3. Create lead entity
        const lead = new Lead(
            LeadId.generate(),
            new UserId(command.agentId),
            command.customerName,
            new PhoneNumber(command.phoneNumber),
            command.dealershipName,
            LeadStatus.SUBMITTED,
            completenessScore
        );

        // 4. Persist lead
        await this.leadRepository.save(lead);

        // 5. Send SMS consent request
        await this.smsService.sendConsentRequest(lead);

        return LeadMapper.toDto(lead);
    }
}

// src/application/use-cases/lead/PurchaseLeadUseCase.ts
export class PurchaseLeadUseCase {
    constructor(
        private leadRepository: ILeadRepository,
        private walletService: WalletService,
        private transactionRepository: ITransactionRepository
    ) {}

    async execute(command: PurchaseLeadCommand): Promise<PurchaseResult> {
        const lead = await this.leadRepository.findById(command.leadId);
        
        if (!lead.canBePurchased()) {
            throw new BusinessRuleError('Lead is not available for purchase');
        }

        // Reserve lead temporarily
        lead.reserve(command.buyerId);
        await this.leadRepository.save(lead);

        try {
            // Deduct wallet credits
            await this.walletService.deductCredits(
                command.buyerId, 
                lead.calculatePrice()
            );

            // Complete purchase
            lead.markAsSold(command.buyerId);
            await this.leadRepository.save(lead);

            return new PurchaseResult(lead.id, true);
        } catch (error) {
            // Release reservation on failure
            lead.releaseReservation();
            await this.leadRepository.save(lead);
            throw error;
        }
    }
}
```

### Infrastructure Layer - External Services

```typescript
// src/infrastructure/external-services/TwilioSMSService.ts
export class TwilioSMSService implements ISMSService {
    constructor(
        private twilioClient: Twilio,
        private webhookUrl: string
    ) {}

    async sendConsentRequest(lead: Lead): Promise<void> {
        const message = `Hi ${lead.customerName}, you recently applied for vehicle finance with ${lead.dealershipName}. Would you like to be contacted by a registered debt review provider? Reply YES to consent or NO to decline.`;

        await this.twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: lead.phoneNumber.value,
            statusCallback: `${this.webhookUrl}/sms-status/${lead.id.value}`
        });
    }

    async handleWebhook(leadId: string, response: string): Promise<void> {
        const lead = await this.leadRepository.findById(new LeadId(leadId));
        
        if (response.toUpperCase().includes('YES')) {
            lead.verifyConsent();
        } else if (response.toUpperCase().includes('NO')) {
            lead.rejectConsent();
        }
        
        await this.leadRepository.save(lead);
    }
}

// src/infrastructure/database/repositories/PrismaLeadRepository.ts
export class PrismaLeadRepository implements ILeadRepository {
    constructor(private prisma: PrismaClient) {}

    async save(lead: Lead): Promise<void> {
        await this.prisma.lead.upsert({
            where: { id: lead.id.value },
            create: {
                id: lead.id.value,
                agentId: lead.agentId.value,
                customerName: lead.customerName,
                phoneNumber: lead.phoneNumber.value,
                dealershipName: lead.dealershipName,
                status: lead.status,
                completenessScore: lead.completenessScore,
                priceFrozen: lead.priceFrozen?.amount
            },
            update: {
                status: lead.status,
                completenessScore: lead.completenessScore,
                priceFrozen: lead.priceFrozen?.amount
            }
        });
    }

    async findById(id: LeadId): Promise<Lead | null> {
        const leadData = await this.prisma.lead.findUnique({
            where: { id: id.value }
        });

        if (!leadData) return null;

        return new Lead(
            new LeadId(leadData.id),
            new UserId(leadData.agentId),
            leadData.customerName,
            new PhoneNumber(leadData.phoneNumber),
            leadData.dealershipName,
            leadData.status as LeadStatus,
            leadData.completenessScore,
            leadData.priceFrozen ? new Money(leadData.priceFrozen) : undefined
        );
    }
}
```

### Presentation Layer - API Controllers

```typescript
// src/presentation/api/controllers/LeadController.ts
@Controller('/api/leads')
export class LeadController {
    constructor(
        private submitLeadUseCase: SubmitLeadUseCase,
        private purchaseLeadUseCase: PurchaseLeadUseCase,
        private getLeadsUseCase: GetLeadsUseCase
    ) {}

    @Post('/')
    @UseGuards(AuthGuard, RoleGuard([UserRole.AGENT]))
    async submitLead(@Body() dto: SubmitLeadDto, @User() user: UserPayload): Promise<LeadResponseDto> {
        const command = new SubmitLeadCommand(
            user.id,
            dto.customerName,
            dto.phoneNumber,
            dto.dealershipName,
            dto.additionalInfo
        );

        const result = await this.submitLeadUseCase.execute(command);
        return new LeadResponseDto(result);
    }

    @Post('/:id/purchase')
    @UseGuards(AuthGuard, RoleGuard([UserRole.BUYER]))
    async purchaseLead(@Param('id') leadId: string, @User() user: UserPayload): Promise<PurchaseResponseDto> {
        const command = new PurchaseLeadCommand(leadId, user.id);
        const result = await this.purchaseLeadUseCase.execute(command);
        return new PurchaseResponseDto(result);
    }

    @Get('/')
    @UseGuards(AuthGuard)
    async getLeads(@Query() query: GetLeadsQueryDto, @User() user: UserPayload): Promise<LeadListResponseDto> {
        const queryCommand = new GetLeadsQuery(
            user.id,
            user.role,
            query.status,
            query.page,
            query.limit
        );

        const result = await this.getLeadsUseCase.execute(queryCommand);
        return new LeadListResponseDto(result);
    }
}

// src/presentation/api/controllers/WebhookController.ts
@Controller('/api/webhooks')
export class WebhookController {
    constructor(
        private smsService: ISMSService,
        private logger: ILogger
    ) {}

    @Post('/sms/:leadId')
    async handleSMSWebhook(
        @Param('leadId') leadId: string,
        @Body() payload: TwilioWebhookPayload
    ): Promise<void> {
        try {
            await this.smsService.handleWebhook(leadId, payload.Body);
            this.logger.info('SMS webhook processed successfully', { leadId, response: payload.Body });
        } catch (error) {
            this.logger.error('SMS webhook processing failed', { leadId, error: error.message });
            throw new InternalServerErrorException('Webhook processing failed');
        }
    }
}
```

## 🔐 SECURITY ARCHITECTURE

### Authentication & Authorization

```typescript
// src/infrastructure/security/AuthMiddleware.ts
export class AuthMiddleware implements NestMiddleware {
    constructor(
        private jwtService: JwtService,
        private userRepository: IUserRepository
    ) {}

    async use(req: Request, res: Response, next: NextFunction): Promise<void> {
        const token = this.extractTokenFromHeader(req);
        
        if (!token) {
            throw new UnauthorizedException('Access token required');
        }

        try {
            const payload = await this.jwtService.verifyAsync(token);
            const user = await this.userRepository.findById(payload.sub);
            
            if (!user || !user.isActive) {
                throw new UnauthorizedException('Invalid or inactive user');
            }

            req.user = {
                id: user.id.value,
                email: user.email,
                role: user.role,
                companyId: user.companyId?.value
            };

            next();
        } catch (error) {
            throw new UnauthorizedException('Invalid access token');
        }
    }
}

// src/infrastructure/security/RoleGuard.ts
@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        return requiredRoles.includes(user.role);
    }
}
```

### Input Validation & Sanitization

```typescript
// src/infrastructure/security/ValidationPipe.ts
export class CustomValidationPipe extends ValidationPipe {
    constructor() {
        super({
            whitelist: true, // Strip unknown properties
            forbidNonWhitelisted: true, // Throw error for unknown properties
            transform: true, // Transform payloads to DTO instances
            transformOptions: {
                enableImplicitConversion: false // Explicit type conversion only
            },
            exceptionFactory: (errors: ValidationError[]) => {
                const messages = errors.map(error => 
                    Object.values(error.constraints || {}).join(', ')
                );
                return new BadRequestException({
                    message: 'Validation failed',
                    errors: messages
                });
            }
        });
    }
}

// src/presentation/dto/SubmitLeadDto.ts
export class SubmitLeadDto {
    @IsString()
    @Length(2, 100)
    @Matches(/^[a-zA-Z\s]+$/, { message: 'Customer name must contain only letters and spaces' })
    customerName: string;

    @IsString()
    @Matches(/^\+27[0-9]{9}$/, { message: 'Phone number must be in format +27xxxxxxxxx' })
    phoneNumber: string;

    @IsString()
    @Length(2, 100)
    @IsNotEmpty()
    dealershipName: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    additionalInfo?: string;

    @IsBoolean()
    @IsNotEmpty()
    consentConfirmed: boolean;
}
```

### Rate Limiting & DDoS Protection

```typescript
// src/infrastructure/security/RateLimiter.ts
export class RateLimiterService {
    private redis: Redis;
    private windowMs = 60 * 1000; // 1 minute
    private maxRequests = 100; // per window

    constructor() {
        this.redis = new Redis(process.env.REDIS_URL);
    }

    async isAllowed(identifier: string): Promise<boolean> {
        const key = `rate_limit:${identifier}`;
        const current = await this.redis.incr(key);
        
        if (current === 1) {
            await this.redis.expire(key, this.windowMs / 1000);
        }
        
        return current <= this.maxRequests;
    }

    async getRemainingRequests(identifier: string): Promise<number> {
        const key = `rate_limit:${identifier}`;
        const current = await this.redis.get(key);
        return Math.max(0, this.maxRequests - (parseInt(current || '0')));
    }
}

@Injectable()
export class RateLimitGuard implements CanActivate {
    constructor(private rateLimiter: RateLimiterService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const identifier = request.user?.id || request.ip;
        
        const allowed = await this.rateLimiter.isAllowed(identifier);
        
        if (!allowed) {
            throw new TooManyRequestsException('Rate limit exceeded');
        }
        
        return true;
    }
}
```

## 📊 DATABASE DESIGN

### Schema with Row-Level Security

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User roles enum
CREATE TYPE user_role AS ENUM ('agent', 'buyer', 'admin');

-- Lead status enum
CREATE TYPE lead_status AS ENUM (
    'submitted', 'pending_verification', 'verified', 'rejected',
    'available', 'reserved', 'sold', 'disputed', 'closed'
);

-- Transaction types enum
CREATE TYPE transaction_type AS ENUM ('credit', 'debit', 'refund', 'commission');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role user_role NOT NULL,
    company_id UUID,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Leads table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES users(id),
    buyer_id UUID REFERENCES users(id),
    customer_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    dealership_name VARCHAR(100) NOT NULL,
    status lead_status NOT NULL DEFAULT 'submitted',
    completeness_score INTEGER DEFAULT 0,
    price_frozen DECIMAL(10,2),
    additional_info TEXT,
    consent_verified_at TIMESTAMP,
    reserved_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Wallet transactions table
CREATE TABLE wallet_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    type transaction_type NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    reference VARCHAR(255),
    lead_id UUID REFERENCES leads(id),
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Disputes table
CREATE TABLE disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES leads(id),
    raised_by UUID NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'open',
    resolution TEXT,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Audit log table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY lead_access_policy ON leads
    FOR ALL TO authenticated_users
    USING (
        agent_id = current_user_id() OR 
        buyer_id = current_user_id() OR 
        current_user_role() = 'admin'
    );

CREATE POLICY wallet_access_policy ON wallet_transactions
    FOR ALL TO authenticated_users
    USING (user_id = current_user_id() OR current_user_role() = 'admin');

-- Indexes for performance
CREATE INDEX idx_leads_agent_id ON leads(agent_id);
CREATE INDEX idx_leads_buyer_id ON leads(buyer_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_wallet_transactions_user_id ON wallet_transactions(user_id);
CREATE INDEX idx_wallet_transactions_created_at ON wallet_transactions(created_at);
```

## 🚀 DEPLOYMENT ARCHITECTURE

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### Kubernetes Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: digilead-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: digilead-api
  template:
    metadata:
      labels:
        app: digilead-api
    spec:
      containers:
      - name: api
        image: digilead/api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: digilead-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: digilead-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

### Monitoring & Observability

```typescript
// src/infrastructure/monitoring/HealthCheckService.ts
@Injectable()
export class HealthCheckService {
    constructor(
        private prisma: PrismaClient,
        private redis: Redis,
        private smsService: ISMSService
    ) {}

    async checkHealth(): Promise<HealthStatus> {
        const checks = await Promise.allSettled([
            this.checkDatabase(),
            this.checkRedis(),
            this.checkSMSService()
        ]);

        const status = checks.every(check => check.status === 'fulfilled') ? 'healthy' : 'unhealthy';

        return {
            status,
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            checks: {
                database: checks[0].status === 'fulfilled' ? 'connected' : 'disconnected',
                redis: checks[1].status === 'fulfilled' ? 'connected' : 'disconnected',
                sms: checks[2].status === 'fulfilled' ? 'operational' : 'down'
            }
        };
    }

    private async checkDatabase(): Promise<void> {
        await this.prisma.$queryRaw`SELECT 1`;
    }

    private async checkRedis(): Promise<void> {
        await this.redis.ping();
    }

    private async checkSMSService(): Promise<void> {
        // Implementation depends on SMS service
        await this.smsService.healthCheck();
    }
}
```

This technical architecture provides a comprehensive foundation for building DigiLead with enterprise-grade security, scalability, and maintainability.tion Layer - Use Cases & Services

```typescript
// src/application/use-cases/lead/SubmitLeadUseCase.ts
export class SubmitLeadUseCase {
    constructor(
        private leadRepository: ILeadRepository,
        private smsService: ISMSService,
        private scoringService: LeadScoringService
    ) {}

    async execute(command: SubmitLeadCommand): Promise<LeadDto> {
        // 1. Validate input data
        const validationResult = this.validateLeadData(command);
        if (!validationResult.isValid) {
            throw new ValidationError(validationResult.errors);
        }

        // 2. Calculate completeness score
        const completenessScore = this.scoringService.calculateCompleteness(command);

        // 3. Create lead entity
        const lead = new Lead(
            LeadId.generate(),
            new UserId(command.agentId),
            command.customerName,
            new PhoneNumber(command.phoneNumber),
            command.dealershipName,
            LeadStatus.SUBMITTED,
            completenessScore
        );

        // 4. Persist lead
        await this.leadRepository.save(lead);

        // 5. Send SMS co