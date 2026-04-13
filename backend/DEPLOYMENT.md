# DigiLead Backend Deployment Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

## Environment Setup

1. Copy environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your credentials:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/digilead
JWT_SECRET=your-super-secret-key-change-this
REDIS_URL=redis://localhost:6379
SMS_FACTORY_API_KEY=your-sms-factory-key
```

## Local Development

### Without Docker

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start development server
npm run dev
```

### With Docker

```bash
# Start all services (PostgreSQL, Redis, API)
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

## Database Setup

### Create Database
```sql
CREATE DATABASE digilead;
CREATE USER digilead WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE digilead TO digilead;
```

### Run Migrations
```bash
npm run prisma:migrate
```

### Seed Database (Optional)
```bash
npm run prisma:seed
```

## Production Deployment

### Build for Production

```bash
# Install production dependencies
npm ci --only=production

# Generate Prisma client
npm run prisma:generate

# Build TypeScript
npm run build

# Start production server
npm start
```

### Docker Production Build

```bash
# Build image
docker build -t digilead-api:latest .

# Run container
docker run -d \
  --name digilead-api \
  -p 3000:3000 \
  --env-file .env \
  digilead-api:latest
```

### Docker Compose Production

```bash
# Start with production config
docker-compose -f docker-compose.prod.yml up -d
```

## Cloud Deployment

### Railway

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login and deploy:
```bash
railway login
railway init
railway up
```

3. Add environment variables in Railway dashboard

### Render

1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `npm install && npm run build`
4. Set start command: `npm start`
5. Add environment variables

### AWS EC2

1. Launch EC2 instance (Ubuntu 22.04)
2. Install dependencies:
```bash
sudo apt update
sudo apt install -y nodejs npm postgresql redis
```

3. Clone repository and setup:
```bash
git clone <your-repo>
cd backend
npm install
npm run build
```

4. Setup PM2 for process management:
```bash
npm install -g pm2
pm2 start dist/main.js --name digilead-api
pm2 startup
pm2 save
```

### Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name api.digilead.co.za;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## SSL Certificate (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.digilead.co.za
```

## Monitoring

### Health Check
```bash
curl http://localhost:3000/health
```

### Logs
```bash
# View logs
tail -f logs/combined.log

# View error logs
tail -f logs/error.log
```

### PM2 Monitoring
```bash
pm2 monit
pm2 logs digilead-api
```

## Backup & Recovery

### Database Backup
```bash
# Backup
pg_dump -U digilead digilead > backup_$(date +%Y%m%d).sql

# Restore
psql -U digilead digilead < backup_20240101.sql
```

### Automated Backups (Cron)
```bash
# Add to crontab
0 2 * * * pg_dump -U digilead digilead > /backups/digilead_$(date +\%Y\%m\%d).sql
```

## Scaling

### Horizontal Scaling
- Use load balancer (Nginx, HAProxy)
- Deploy multiple API instances
- Share Redis and PostgreSQL

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Add database indexes

## Troubleshooting

### Port Already in Use
```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Redis Connection Issues
```bash
# Check Redis status
sudo systemctl status redis

# Restart Redis
sudo systemctl restart redis
```

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong database passwords
- [ ] Enable firewall (UFW)
- [ ] Setup SSL/TLS certificates
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Regular security updates
- [ ] Database backups automated
- [ ] Monitor logs for suspicious activity

## Performance Optimization

- Enable Redis caching
- Add database indexes
- Use connection pooling
- Enable gzip compression
- Optimize Prisma queries
- Monitor with APM tools

## Support

For deployment issues, check:
- Application logs: `logs/combined.log`
- Error logs: `logs/error.log`
- System logs: `journalctl -u digilead-api`
