# 🚀 DigiLead Quick Start Guide

Get DigiLead running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL running (or use Docker)
- Redis running (or use Docker)

## Option 1: Quick Development Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 3. Start database services (if using Docker)
docker run -d --name postgres -p 5432:5432 -e POSTGRES_USER=digilead -e POSTGRES_PASSWORD=digilead_password -e POSTGRES_DB=digilead postgres:15-alpine
docker run -d --name redis -p 6379:6379 redis:7-alpine

# 4. Set up database
cd backend
npm run prisma:generate
npm run prisma:migrate
cd ..

# 5. Start both frontend and backend
npm run dev
```

**Access your app:**
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/health

## Option 2: Docker Everything

```bash
# Start all services with Docker
docker-compose -f docker-compose.fullstack.yml up -d

# View logs
docker-compose -f docker-compose.fullstack.yml logs -f
```

## Test the Application

### 1. Register Users

Visit http://localhost:3001 and register:

**Agent Account:**
- Role: Sales Agent
- Email: agent@test.com
- Password: password123

**Buyer Account:**
- Role: Lead Buyer  
- Email: buyer@test.com
- Password: password123

**Admin Account:**
- Role: Admin (register via API or database)

### 2. Test Agent Flow

1. Login as Agent
2. Go to "Submit Lead"
3. Fill in customer details
4. Submit lead
5. View in "My Leads"

### 3. Test Buyer Flow

1. Login as Buyer
2. Go to "Marketplace"
3. Add credits to wallet
4. Purchase available leads

### 4. Test Admin Flow

1. Login as Admin
2. View "Users" - manage all users
3. View "Disputes" - resolve issues
4. Dashboard shows system stats

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# If not running, start it
docker run -d --name postgres -p 5432:5432 -e POSTGRES_USER=digilead -e POSTGRES_PASSWORD=digilead_password -e POSTGRES_DB=digilead postgres:15-alpine
```

### Redis Connection Issues

```bash
# Check if Redis is running
docker ps | grep redis

# If not running, start it
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

### Port Already in Use

```bash
# Kill processes on ports 3000 and 3001
npx kill-port 3000 3001

# Or use different ports
PORT=3002 npm run backend:dev
# Edit frontend/.env.local to use port 3002
```

### Frontend Build Issues

```bash
cd frontend
rm -rf .next node_modules
npm install
npm run build
```

## Default Test Data

The system starts empty. Create test data by:

1. Registering users through the UI
2. Submitting leads as an Agent
3. Adding wallet credits as a Buyer
4. Purchasing leads in the Marketplace

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://digilead:digilead_password@localhost:5432/digilead
JWT_SECRET=your-secret-key
REDIS_URL=redis://localhost:6379
SMS_FACTORY_API_KEY=your-sms-api-key
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Production Deployment

See `DEPLOYMENT.md` for production setup instructions.

## Need Help?

- Check `README.md` for detailed documentation
- Review `API_DOCUMENTATION.md` for API reference
- Check logs in `backend/logs/` directory
- Ensure all services are running: `docker ps`

**You're ready to go!** 🎉