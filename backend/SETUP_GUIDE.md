# DigiLead Backend Setup Guide

Complete step-by-step guide to set up the DigiLead backend from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **PostgreSQL** 15.x or higher ([Download](https://www.postgresql.org/download/))
- **Redis** 7.x or higher ([Download](https://redis.io/download))
- **Git** ([Download](https://git-scm.com/downloads))

## Step 1: Clone Repository

```bash
git clone <your-repository-url>
cd Leadmarketplace/backend
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Express.js (Web framework)
- Prisma (Database ORM)
- JWT & bcrypt (Authentication)
- Bull & Redis (Job queue)
- Winston (Logging)
- And more...

## Step 3: Database Setup

### Create PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE digilead;
CREATE USER digilead WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE digilead TO digilead;

# Exit psql
\q
```

### Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env
```

Edit `.env` file with your credentials:

```env
# Database
DATABASE_URL="postgresql://digilead:your_secure_password@localhost:5432/digilead"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"

# SMS Factory
SMS_FACTORY_API_KEY="your-sms-factory-api-key"
SMS_FACTORY_API_URL="https://api.smsfactory.co.za"
SMS_FACTORY_SENDER_ID="DigiLead"

# Redis
REDIS_URL="redis://localhost:6379"

# CORS
CORS_ORIGIN="http://localhost:3001"

# Email (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@digilead.co.za"
```

## Step 4: Generate Prisma Client

```bash
npm run prisma:generate
```

This generates the Prisma Client based on your schema.

## Step 5: Run Database Migrations

```bash
npm run prisma:migrate
```

This creates all necessary database tables and relationships.

## Step 6: Start Redis

### On Windows:
```bash
# If installed via Chocolatey
redis-server

# Or start as Windows service
net start Redis
```

### On macOS:
```bash
brew services start redis
```

### On Linux:
```bash
sudo systemctl start redis
```

Verify Redis is running:
```bash
redis-cli ping
# Should return: PONG
```

## Step 7: Start Development Server

```bash
npm run dev
```

You should see:
```
🚀 DigiLead API running on port 3000
📊 Environment: development
🔒 CORS Origin: http://localhost:3001
```

## Step 8: Verify Installation

### Check Health Endpoint

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T10:00:00.000Z",
  "uptime": 5.123,
  "checks": {
    "database": "connected",
    "redis": "connected",
    "sms": "operational"
  }
}
```

### Test Registration

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "firstName": "Test",
    "lastName": "User",
    "role": "AGENT"
  }'
```

## Step 9: Database Seeding (Optional)

Create a seed file to populate test data:

```bash
# Create seed script
touch prisma/seed.ts
```

Add seed script to `package.json`:
```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

Run seed:
```bash
npm run prisma:seed
```

## Step 10: View Database (Optional)

Open Prisma Studio to view and edit data:

```bash
npm run prisma:studio
```

This opens a web interface at `http://localhost:5555`

## Common Issues & Solutions

### Issue: Port 3000 already in use

**Solution:**
```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process or change PORT in .env
```

### Issue: Database connection failed

**Solution:**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists
- Check user permissions

```bash
# Test connection
psql -U digilead -d digilead -h localhost
```

### Issue: Redis connection failed

**Solution:**
- Verify Redis is running
- Check REDIS_URL in .env

```bash
# Test Redis
redis-cli ping
```

### Issue: Prisma Client not generated

**Solution:**
```bash
# Regenerate Prisma Client
npm run prisma:generate

# If still failing, delete and regenerate
rm -rf node_modules/.prisma
npm run prisma:generate
```

### Issue: TypeScript compilation errors

**Solution:**
```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

## Development Tools

### Useful Commands

```bash
# View logs
tail -f logs/combined.log

# View error logs only
tail -f logs/error.log

# Check TypeScript errors
npx tsc --noEmit

# Format code
npx prettier --write "src/**/*.ts"

# Lint code
npx eslint "src/**/*.ts"
```

### Database Commands

```bash
# Create new migration
npm run prisma:migrate -- --name migration_name

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# View database schema
npx prisma db pull

# Push schema changes without migration
npx prisma db push
```

### Testing API with Postman

1. Import the API collection (create one from API_DOCUMENTATION.md)
2. Set base URL: `http://localhost:3000/api`
3. For protected routes, add Authorization header:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

## Next Steps

1. **Configure SMS Factory**: Sign up at SMS Factory and add API key to .env
2. **Set up Email**: Configure SMTP settings for email notifications
3. **Review API Documentation**: Check `API_DOCUMENTATION.md`
4. **Explore Endpoints**: Use Postman or curl to test endpoints
5. **Read Deployment Guide**: See `DEPLOYMENT.md` for production setup

## Getting Help

- Check logs in `logs/` directory
- Review error messages carefully
- Ensure all environment variables are set
- Verify all services (PostgreSQL, Redis) are running
- Check firewall settings if connection issues persist

## Production Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a strong random value
- [ ] Use strong database passwords
- [ ] Configure proper CORS_ORIGIN
- [ ] Set NODE_ENV to "production"
- [ ] Enable SSL/TLS
- [ ] Set up proper logging
- [ ] Configure backup strategy
- [ ] Set up monitoring and alerts
- [ ] Review security settings
- [ ] Test all endpoints thoroughly

## Support

For issues or questions:
- Review documentation in `/backend` directory
- Check GitHub issues
- Contact development team

---

**Congratulations!** Your DigiLead backend is now set up and running. 🎉
