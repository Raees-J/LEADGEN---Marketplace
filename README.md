# DigiLead - Lead Marketplace Platform

A production-ready lead marketplace platform for debt review services with SMS verification, dynamic pricing, and comprehensive user management.

## 🌐 Live Application

- **Frontend:** https://your-frontend.onrender.com
- **Backend API:** https://leadgen-marketplace.onrender.com
- **API Health:** https://leadgen-marketplace.onrender.com/health

## 🚀 Quick Start (Local Development)

```bash
# Clone repository
git clone <your-repo>
cd digilead

# Install dependencies
npm install --prefix backend
npm install --prefix frontend

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local

# Start backend (production mode with Neon DB)
cd backend && npm start

# Start frontend (in another terminal)
cd frontend && npm run dev
```

**Access locally:**
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000

**Test Credentials:**
- Agent: agent@test.com / password123
- Buyer: buyer@test.com / password123
- Admin: admin@test.com / password123

## 📁 Project Structure

```
digilead/
├── backend/                 # Node.js + TypeScript API
│   ├── src/
│   │   ├── domain/         # Business entities and logic
│   │   ├── application/    # Use cases and services
│   │   ├── infrastructure/ # External services and data
│   │   └── presentation/   # API controllers and routes
│   ├── prisma/            # Database schema and migrations
│   └── logs/              # Application logs
├── frontend/               # Next.js + TypeScript UI
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Next.js pages
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and API client
└── docs/                  # Documentation
```

## 🎯 Features

### Core Features
- ✅ User Authentication (JWT + bcrypt)
- ✅ Role-Based Access Control (Agent, Buyer, Admin)
- ✅ Lead Submission & Management
- ✅ SMS Consent Verification
- ✅ Dynamic Pricing Engine
- ✅ Wallet System with Credits
- ✅ Lead Purchase Flow
- ✅ Commission Calculations
- ✅ Dispute Resolution
- ✅ Real-time Notifications

### User Interfaces
- ✅ Agent Dashboard - Submit leads, track earnings
- ✅ Buyer Marketplace - Browse and purchase leads
- ✅ Admin Panel - User management, dispute resolution
- ✅ Responsive Design - Mobile-friendly
- ✅ Real-time Updates - Live data synchronization

## 🔧 Development

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- npm or yarn

### Environment Setup

1. **Backend Environment** (`backend/.env`):
```env
DATABASE_URL=postgresql://digilead:password@localhost:5432/digilead
JWT_SECRET=your-super-secret-jwt-key
REDIS_URL=redis://localhost:6379
SMS_FACTORY_API_KEY=your-sms-factory-key
```

2. **Frontend Environment** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### Available Scripts

```bash
# Development
npm run dev                 # Start both frontend and backend
npm run backend:dev         # Start only backend
npm run frontend:dev        # Start only frontend

# Production
npm run build              # Build both applications
npm run start              # Start production servers

# Setup
npm run install:all        # Install all dependencies
npm run setup              # Complete setup with database
```

## 🏗️ Architecture

### Backend (Clean Architecture)
- **Domain Layer**: Business entities and rules
- **Application Layer**: Use cases and services
- **Infrastructure Layer**: Database, external services
- **Presentation Layer**: API controllers and routes

### Frontend (Component Architecture)
- **Pages**: Next.js page components
- **Components**: Reusable UI components
- **Hooks**: Custom React hooks for state management
- **Services**: API client and utilities

### Database Schema
- Users (agents, buyers, admins)
- Leads (with status tracking)
- Wallet transactions
- Disputes and feedback
- Audit logs and notifications

## 🔐 Security Features

- JWT authentication with refresh tokens
- Role-based access control
- Input validation and sanitization
- Rate limiting (100 req/min)
- SQL injection prevention
- XSS protection
- CORS configuration
- Audit logging

## 📱 User Roles

### Sales Agent
- Submit new leads
- Track lead status and earnings
- View performance metrics
- Manage wallet and withdrawals

### Lead Buyer
- Browse available leads
- Purchase leads with credits
- Provide feedback on lead quality
- Manage wallet and top-ups

### Administrator
- Manage all users
- Resolve disputes
- View system analytics
- Configure system settings

## 🚀 Deployment

### Production Deployment

1. **Server Setup**:
```bash
# Ubuntu server setup
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose nginx certbot
```

2. **Application Deployment**:
```bash
# Clone repository
git clone <your-repo>
cd digilead

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Deploy with Docker
docker-compose -f docker-compose.fullstack.yml up -d
```

3. **SSL Setup**:
```bash
# Install SSL certificate
sudo certbot --nginx -d yourdomain.com
```

### Environment Variables (Production)

**Backend**:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong random secret for JWT
- `SMS_FACTORY_API_KEY` - SMS service API key
- `REDIS_URL` - Redis connection string

**Frontend**:
- `NEXT_PUBLIC_API_URL` - Backend API URL

## 📊 API Documentation

Complete API documentation is available at:
- Development: http://localhost:3000/api-docs
- See `backend/API_DOCUMENTATION.md` for detailed reference

### Key Endpoints

```bash
# Authentication
POST /api/auth/register
POST /api/auth/login

# Leads
POST /api/leads              # Submit lead (Agent)
GET  /api/leads/my-leads     # Get agent leads
GET  /api/leads/available    # Get available leads (Buyer)
POST /api/leads/:id/purchase # Purchase lead (Buyer)

# Wallet
GET  /api/wallet/balance
POST /api/wallet/credits
GET  /api/wallet/transactions

# Admin
GET  /api/admin/users
GET  /api/admin/stats
```

## 🧪 Testing

```bash
# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test

# Run integration tests
npm run test:integration
```

## 📈 Performance

- API Response Time: < 200ms average
- Database Query Time: < 50ms average
- Frontend Load Time: < 2s
- Concurrent Users: 1000+
- Uptime Target: 99.9%

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation in `/docs`
- Review API documentation
- Check GitHub issues
- Contact the development team

---

**DigiLead - Transforming the lead generation industry with technology** 🚀