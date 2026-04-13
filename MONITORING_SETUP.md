# Monitoring & Error Tracking Setup Guide

**Last Updated:** 2026-04-08  
**Status:** Ready to Configure

---

## 🎯 Overview

This guide covers setting up production monitoring for DigiLead:

1. **Sentry** - Error tracking and performance monitoring (FREE tier)
2. **UptimeRobot** - Uptime monitoring and alerts (FREE tier)
3. **Render Metrics** - Built-in monitoring (Included)

**Total Cost:** $0/month (using free tiers)

---

## 1. Sentry Error Tracking

### What is Sentry?

Sentry captures errors and performance issues in real-time, helping you:
- Know when your app breaks (before users complain)
- See the exact error with stack traces
- Track which users are affected
- Monitor performance bottlenecks

### Setup Steps

#### Step 1: Create Sentry Account

1. Go to [https://sentry.io/signup/](https://sentry.io/signup/)
2. Sign up with GitHub (recommended) or email
3. Choose "Free" plan (5,000 errors/month)

#### Step 2: Create Projects

**Backend Project:**
1. Click "Create Project"
2. Platform: **Node.js**
3. Project name: `digilead-backend`
4. Copy the DSN (looks like: `https://xxx@xxx.ingest.sentry.io/xxx`)

**Frontend Project:**
1. Click "Create Project" again
2. Platform: **Next.js**
3. Project name: `digilead-frontend`
4. Copy the DSN

#### Step 3: Add DSN to Environment Variables

**Backend (.env):**
```bash
SENTRY_DSN=https://your-backend-dsn@sentry.io/project-id
```

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_SENTRY_DSN=https://your-frontend-dsn@sentry.io/project-id
SENTRY_DSN=https://your-frontend-dsn@sentry.io/project-id
```

**Render (Backend):**
1. Go to Render Dashboard → Your Backend Service
2. Environment → Add Environment Variable
3. Key: `SENTRY_DSN`
4. Value: Your backend DSN
5. Save Changes

**Render (Frontend):**
1. Go to Render Dashboard → Your Frontend Service
2. Environment → Add Environment Variable
3. Add both `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_DSN`
4. Save Changes

#### Step 4: Deploy and Test

```bash
# Redeploy backend
cd backend
git add .
git commit -m "Add Sentry error tracking"
git push

# Redeploy frontend
cd frontend
git add .
git commit -m "Add Sentry error tracking"
git push
```

#### Step 5: Test Error Tracking

**Test Backend:**
```bash
# Create a test error endpoint (temporary)
curl https://your-backend.onrender.com/api/test-error
```

**Test Frontend:**
1. Open your frontend
2. Open browser console
3. Type: `throw new Error("Test Sentry")`
4. Check Sentry dashboard for the error

#### Step 6: Configure Alerts

1. Go to Sentry → Settings → Alerts
2. Create alert rule:
   - **Name:** "Critical Errors"
   - **Condition:** "An event is seen"
   - **Filter:** "level equals error"
   - **Action:** "Send email to [your-email]"
3. Save

### What Sentry Tracks

**Automatically:**
- Unhandled exceptions
- Promise rejections
- API errors
- Performance issues
- User sessions (with replay)

**Custom Tracking:**
```typescript
// Backend
import { SentryService } from './infrastructure/monitoring/SentryService';

// Capture exception
try {
  // risky code
} catch (error) {
  SentryService.captureException(error, {
    userId: user.id,
    action: 'purchase_lead'
  });
}

// Capture message
SentryService.captureMessage('Payment processed', 'info', {
  amount: 100,
  userId: user.id
});

// Set user context
SentryService.setUser({
  id: user.id,
  email: user.email,
  username: user.name
});
```

---

## 2. UptimeRobot Monitoring

### What is UptimeRobot?

UptimeRobot checks if your website is online every 5 minutes and alerts you if it goes down.

### Setup Steps

#### Step 1: Create Account

1. Go to [https://uptimerobot.com/signUp](https://uptimerobot.com/signUp)
2. Sign up (FREE plan: 50 monitors, 5-minute checks)
3. Verify email

#### Step 2: Add Monitors

**Frontend Monitor:**
1. Click "+ Add New Monitor"
2. Monitor Type: **HTTP(s)**
3. Friendly Name: `DigiLead Frontend`
4. URL: `https://your-frontend.onrender.com`
5. Monitoring Interval: **5 minutes**
6. Monitor Timeout: **30 seconds**
7. Create Monitor

**Backend Health Check:**
1. Click "+ Add New Monitor"
2. Monitor Type: **HTTP(s)**
3. Friendly Name: `DigiLead Backend Health`
4. URL: `https://your-backend.onrender.com/health`
5. Monitoring Interval: **5 minutes**
6. Monitor Timeout: **30 seconds**
7. Create Monitor

**Backend API:**
1. Click "+ Add New Monitor"
2. Monitor Type: **HTTP(s)**
3. Friendly Name: `DigiLead Backend API`
4. URL: `https://your-backend.onrender.com/api/auth/health`
5. Monitoring Interval: **5 minutes**
6. Create Monitor

#### Step 3: Configure Alerts

1. Go to "My Settings" → "Alert Contacts"
2. Add email alert:
   - Type: **Email**
   - Email: Your email
   - Verify email
3. Add SMS alert (optional):
   - Type: **SMS**
   - Phone: Your phone number
   - Verify phone

#### Step 4: Set Alert Preferences

For each monitor:
1. Click monitor name
2. Click "Edit"
3. Alert Contacts: Select your email/SMS
4. Alert When: **Down**
5. Save

### What UptimeRobot Tracks

- Website uptime/downtime
- Response time
- SSL certificate expiry
- Downtime duration
- Uptime percentage

---

## 3. Render Built-in Monitoring

### What Render Provides

Render includes basic monitoring for free:
- CPU usage
- Memory usage
- Request count
- Response times
- Deployment history

### Access Render Metrics

**Backend:**
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click your backend service
3. Click "Metrics" tab
4. View:
   - CPU usage
   - Memory usage
   - Request count
   - Response times

**Frontend:**
1. Click your frontend service
2. Click "Metrics" tab
3. View same metrics

### Set Up Render Alerts

1. Go to service → "Settings"
2. Scroll to "Health Check Path"
3. Set to `/health` (backend) or `/` (frontend)
4. Enable "Auto-Deploy"
5. Save

---

## 4. Monitoring Dashboard

### Create a Simple Dashboard

Create a bookmark folder with these links:

**Production Status:**
- Sentry Backend: `https://sentry.io/organizations/your-org/projects/digilead-backend/`
- Sentry Frontend: `https://sentry.io/organizations/your-org/projects/digilead-frontend/`
- UptimeRobot: `https://uptimerobot.com/dashboard`
- Render Backend: `https://dashboard.render.com/web/your-backend-id`
- Render Frontend: `https://dashboard.render.com/web/your-frontend-id`

**Quick Health Checks:**
- Frontend: `https://your-frontend.onrender.com`
- Backend Health: `https://your-backend.onrender.com/health`
- Backend API: `https://your-backend.onrender.com/api/auth/health`

---

## 5. Alert Configuration

### Recommended Alert Setup

**Critical (Immediate Action):**
- Service down (UptimeRobot → Email + SMS)
- High error rate (Sentry → Email)
- Database connection failed (Sentry → Email)

**Warning (Check Soon):**
- Slow response times (Sentry → Email)
- High memory usage (Render → Email)
- SSL certificate expiring (UptimeRobot → Email)

**Info (Monitor):**
- New deployments (Render → Email)
- User errors (Sentry → Dashboard only)

---

## 6. Monitoring Checklist

### Daily Checks (Automated)
- [x] UptimeRobot checks every 5 minutes
- [x] Sentry captures errors automatically
- [x] Render tracks metrics automatically

### Weekly Manual Checks
- [ ] Review Sentry error trends
- [ ] Check UptimeRobot uptime percentage
- [ ] Review Render resource usage
- [ ] Check for slow API endpoints

### Monthly Reviews
- [ ] Analyze error patterns
- [ ] Review uptime statistics
- [ ] Optimize slow endpoints
- [ ] Update alert thresholds

---

## 7. Troubleshooting

### Sentry Not Capturing Errors

**Check:**
1. Is `SENTRY_DSN` set in environment variables?
2. Is the DSN correct?
3. Redeploy after adding DSN
4. Check Sentry dashboard for "Waiting for events"

**Test:**
```bash
# Backend
curl https://your-backend.onrender.com/api/test-error

# Frontend
# Open browser console and type:
throw new Error("Test Sentry");
```

### UptimeRobot Showing Down

**Check:**
1. Is your service actually down? (Visit URL)
2. Is Render service sleeping? (Free tier sleeps after 15 min)
3. Is health check endpoint working?
4. Check Render logs for errors

**Fix:**
- Upgrade to Render paid plan ($7/month) to prevent sleeping
- Or accept occasional false alarms on free tier

### High Error Rate in Sentry

**Investigate:**
1. Go to Sentry → Issues
2. Sort by "Frequency"
3. Click top error
4. Review:
   - Error message
   - Stack trace
   - User context
   - Breadcrumbs (what user did before error)
5. Fix the issue
6. Deploy fix
7. Mark issue as "Resolved"

---

## 8. Cost Breakdown

### Free Tier Limits

**Sentry (FREE):**
- 5,000 errors/month
- 10,000 performance transactions/month
- 1 team member
- 30-day data retention

**UptimeRobot (FREE):**
- 50 monitors
- 5-minute check interval
- Email alerts
- SMS alerts (50/month)

**Render (Included):**
- Basic metrics
- Deployment logs
- Health checks

### When to Upgrade

**Sentry ($26/month):**
- Upgrade when: >5,000 errors/month
- You get: 50,000 errors/month, 100,000 transactions

**UptimeRobot ($7/month):**
- Upgrade when: Need 1-minute checks
- You get: 1-minute interval, more SMS alerts

**Render ($7-14/month per service):**
- Upgrade when: Free tier sleeps too much
- You get: Always-on service, more resources

---

## 9. Best Practices

### Error Handling

**Do:**
- Capture errors with context (user ID, action, data)
- Set user context in Sentry
- Add breadcrumbs for user actions
- Filter sensitive data (passwords, tokens)

**Don't:**
- Capture every error (filter noise)
- Send sensitive data to Sentry
- Ignore error patterns
- Let errors go unnoticed

### Monitoring

**Do:**
- Check dashboard daily
- Set up email alerts
- Review error trends weekly
- Fix high-frequency errors first

**Don't:**
- Ignore alerts
- Let errors pile up
- Disable monitoring
- Forget to test alerts

---

## 10. Quick Reference

### Sentry Commands

```typescript
// Capture exception
SentryService.captureException(error, { context });

// Capture message
SentryService.captureMessage('message', 'info', { context });

// Set user
SentryService.setUser({ id, email, username });

// Clear user
SentryService.clearUser();

// Add breadcrumb
SentryService.addBreadcrumb({
  message: 'User clicked button',
  category: 'ui',
  level: 'info'
});
```

### Health Check URLs

```
Frontend: https://your-frontend.onrender.com
Backend Health: https://your-backend.onrender.com/health
Backend API: https://your-backend.onrender.com/api/auth/health
```

### Alert Response

**Service Down:**
1. Check UptimeRobot dashboard
2. Visit URL manually
3. Check Render logs
4. Check Sentry for errors
5. Restart service if needed

**High Errors:**
1. Check Sentry dashboard
2. Identify error pattern
3. Review recent deployments
4. Rollback if needed
5. Fix and redeploy

---

## 11. Next Steps

1. ✅ Sentry installed (packages added)
2. ✅ Sentry configured (code ready)
3. [ ] Get Sentry DSN (sign up)
4. [ ] Add DSN to environment variables
5. [ ] Deploy and test
6. [ ] Set up UptimeRobot
7. [ ] Configure alerts
8. [ ] Test alerts
9. [ ] Add to daily routine

---

**Remember:** Monitoring is not optional. You need to know when things break!

**Free tier is perfect for starting out. Upgrade when you have users and revenue.**

---

**Last Updated:** 2026-04-08  
**Status:** Ready to configure (just need DSN from Sentry)
