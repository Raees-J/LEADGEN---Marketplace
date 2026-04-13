# Production Deployment Checklist

## ✅ Pre-Deployment (COMPLETED)

- [x] Database setup (Neon PostgreSQL)
- [x] Database migrations created and applied
- [x] Test data seeded
- [x] TypeScript compilation successful
- [x] Twilio removed (using SMS Factory)
- [x] Production backend tested locally

## 🚀 Render Deployment Steps

### Step 1: Deploy Backend

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   ```
   Name: digilead-backend
   Root Directory: backend
   Environment: Node
   Build Command: npm install && npm run build && npx prisma generate && npx prisma migrate deploy
   Start Command: npm start
   ```

5. Add Environment Variables:
   ```bash
   DATABASE_URL=<your-neon-database-url>
   
   JWT_SECRET=<generate-a-long-random-string-here>
   JWT_EXPIRES_IN=7d
   NODE_ENV=production
   PORT=3000
   
   # Will update after frontend deployment
   CORS_ORIGIN=https://your-frontend-url.onrender.com
   
   # SMS Factory credentials (get from smsfactory.co.za)
   SMS_FACTORY_API_KEY=your-api-key
   SMS_FACTORY_API_URL=https://api.smsfactory.co.za
   SMS_FACTORY_SENDER_ID=DigiLead
   ```

6. Click **"Create Web Service"**
7. Wait for deployment (5-10 minutes)
8. Note your backend URL: `https://digilead-backend.onrender.com`

### Step 2: Seed Production Database

After backend deploys successfully:

1. Go to backend service → **Shell** tab
2. Run: `npm run seed`
3. Verify test users created

### Step 3: Deploy Frontend

1. Click **"New"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:
   ```
   Name: digilead-frontend
   Root Directory: frontend
   Environment: Node
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. Add Environment Variables:
   ```bash
   NEXT_PUBLIC_API_URL=https://digilead-backend.onrender.com/api
   NODE_ENV=production
   ```

5. Click **"Create Web Service"**
6. Wait for deployment (5-10 minutes)
7. Note your frontend URL: `https://digilead-frontend.onrender.com`

### Step 4: Update Backend CORS

1. Go to backend service → **Environment** tab
2. Update `CORS_ORIGIN` to your frontend URL:
   ```
   CORS_ORIGIN=https://digilead-frontend.onrender.com
   ```
3. Click **"Save Changes"**
4. Backend will automatically redeploy

---

## 🧪 Post-Deployment Testing

### 1. Backend Health Check
```bash
curl https://digilead-backend.onrender.com/health
```
Expected: `{"status":"ok"}`

### 2. Frontend Access
Visit: `https://digilead-frontend.onrender.com`
Expected: Marketplace page loads

### 3. Test Login
- Email: `agent@test.com`
- Password: `password123`
Expected: Successfully logs in to agent dashboard

### 4. Test API Endpoints
```bash
# Login
curl -X POST https://digilead-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"agent@test.com","password":"password123"}'

# Get leads (use token from login response)
curl https://digilead-backend.onrender.com/api/leads/available \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔒 Security Checklist

### Before Going Live:

- [ ] Change JWT_SECRET to a strong random string (use: `openssl rand -base64 32`)
- [ ] Get real SMS Factory API credentials
- [ ] Set up custom domain with SSL
- [ ] Enable Render's DDoS protection
- [ ] Set up monitoring and alerts
- [ ] Configure backup strategy
- [ ] Review and update CORS_ORIGIN for production domain
- [ ] Set up error tracking (Sentry)
- [ ] Configure rate limiting properly
- [ ] Review all environment variables

---

## 💰 Cost Optimization

### Free Tier (Current):
- Neon Database: FREE
- Backend: FREE (spins down after 15 min)
- Frontend: FREE (spins down after 15 min)
- **Total: $0/month**

### Recommended for Production:
- Neon Database: FREE
- Backend Starter: $7/month (always on)
- Frontend Starter: $7/month (always on)
- **Total: $14/month**

### When to Upgrade:
- Upgrade when spin-down delays affect user experience
- Typically after 50+ daily active users

---

## 🐛 Troubleshooting

### Backend won't start:
1. Check logs in Render dashboard
2. Verify DATABASE_URL is correct
3. Ensure migrations ran successfully
4. Check Node version compatibility

### Frontend can't connect:
1. Verify NEXT_PUBLIC_API_URL is correct
2. Check CORS_ORIGIN in backend
3. Test backend health endpoint directly
4. Check browser console for errors

### Database errors:
1. Verify Neon database is active
2. Check connection string format
3. Ensure migrations are up to date
4. Check Neon dashboard for issues

### Slow performance:
1. Upgrade to paid tier (removes spin-down)
2. Check database query performance
3. Add Redis caching
4. Optimize frontend bundle size

---

## 📊 Monitoring

### Set Up Alerts:
1. Render: Deploy failure notifications
2. Neon: Database usage alerts
3. Uptime monitoring (UptimeRobot, Pingdom)
4. Error tracking (Sentry)

### Key Metrics to Watch:
- Response times
- Error rates
- Database connections
- Memory usage
- API request volume

---

## 🚀 Going Live

### Final Steps:

1. **Custom Domain** (Optional but recommended):
   - Add domain in Render
   - Update DNS records
   - SSL automatically provisioned
   - Update CORS_ORIGIN and NEXT_PUBLIC_API_URL

2. **Payment Gateway**:
   - Set up PayFast merchant account
   - Add PayFast credentials to backend
   - Test payment flow in sandbox
   - Switch to production mode

3. **SMS Integration**:
   - Purchase SMS Factory credits
   - Test SMS sending
   - Monitor SMS delivery rates

4. **Legal Compliance**:
   - Ensure POPIA compliance
   - Privacy policy accessible
   - Terms of service accessible
   - Cookie consent working

5. **Launch**:
   - Announce to initial users
   - Monitor closely for first 24 hours
   - Be ready to scale if needed

---

## 📝 Post-Launch

### Week 1:
- Monitor error rates daily
- Check user feedback
- Fix critical bugs immediately
- Optimize based on usage patterns

### Month 1:
- Review costs vs usage
- Optimize database queries
- Add features based on feedback
- Consider upgrading if needed

### Ongoing:
- Regular security updates
- Database backups verification
- Performance monitoring
- Feature development based on user needs

---

## 🎯 Success Criteria

Your deployment is successful when:
- ✅ Users can register and login
- ✅ Agents can submit leads
- ✅ Buyers can purchase leads
- ✅ SMS notifications work
- ✅ Payment processing works
- ✅ No critical errors in logs
- ✅ Response times < 2 seconds
- ✅ Uptime > 99%

---

## 🆘 Support

If you encounter issues:
1. Check Render logs
2. Check Neon dashboard
3. Review this checklist
4. Check GitHub issues
5. Contact Render support (paid plans)

---

## 🎉 You're Ready!

Your production-ready DigiLead platform is configured and ready to deploy. Follow the steps above and you'll be live in under 30 minutes!

**Test Credentials (Production):**
- Agent: agent@test.com / password123
- Buyer: buyer@test.com / password123
- Admin: admin@test.com / password123

**Remember:** Change these passwords after initial testing!
