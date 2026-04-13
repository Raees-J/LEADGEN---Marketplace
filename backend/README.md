# DigiLead Backend API

Complete backend implementation for the DigiLead marketplace platform.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your database credentials

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start development server
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Leads (Agent)
- `POST /api/leads` - Submit new lead
- `GET /api/leads/my-leads` - Get agent's leads

### Leads (Buyer)
- `GET /api/leads/available` - Get available leads
- `POST /api/leads/:leadId/purchase` - Purchase lead

### Wallet
- `GET /api/wallet/balance` - Get wallet balance
- `POST /api/wallet/credits` - Add credits
- `GET /api/wallet/transactions` - Get transaction history

### Admin
- `POST /api/leads/:leadId/verify` - Verify lead consent

## Architecture

- **Domain Layer**: Business entities and logic
- **Application Layer**: Use cases and services
- **Infrastructure Layer**: Database and external services
- **Presentation Layer**: API controllers and routes

## Database

PostgreSQL with Prisma ORM. Schema includes:
- Users (agents, buyers, admins)
- Leads with status tracking
- Wallet transactions
- Disputes
- Audit logs

## Security

- JWT authentication
- Role-based access control
- Helmet security headers
- Input validation
- CORS protection
