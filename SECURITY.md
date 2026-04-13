# Security Best Practices & Guidelines

**Last Updated:** 2026-04-08

---

## 🔒 Critical Security Checklist

### ✅ Before Committing Code

- [ ] No hardcoded credentials in code
- [ ] No API keys in source files
- [ ] No database URLs in documentation
- [ ] All secrets in `.env` files
- [ ] `.env` files in `.gitignore`
- [ ] No test passwords in production
- [ ] No commented-out secrets

### ✅ Before Deploying

- [ ] Strong JWT_SECRET generated
- [ ] Database credentials rotated
- [ ] API keys are production keys
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Security headers configured

---

## 🚨 Exposed Secrets - IMMEDIATE ACTION REQUIRED

### If You Accidentally Committed Secrets:

1. **Rotate ALL credentials immediately:**
   ```bash
   # Generate new JWT secret
   openssl rand -base64 64
   
   # Update in Render dashboard
   # Rotate database password in Neon
   # Regenerate API keys
   ```

2. **Remove from Git history:**
   ```bash
   # Use BFG Repo-Cleaner or git-filter-repo
   # DO NOT use git filter-branch (deprecated)
   
   # Example with BFG
   bfg --replace-text passwords.txt
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive
   ```

3. **Force push (if private repo):**
   ```bash
   git push --force
   ```

4. **If public repo:**
   - Consider the secrets compromised
   - Rotate everything immediately
   - Monitor for unauthorized access

---

## 🔐 Environment Variables Management

### Development (.env files)

**backend/.env:**
```bash
# Database - NEVER commit real credentials
DATABASE_URL=postgresql://user:password@localhost:5432/digilead

# JWT - Generate with: openssl rand -base64 64
JWT_SECRET=<generate-strong-random-secret-minimum-32-characters>
JWT_EXPIRES_IN=7d

# Application
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3001

# SMS Factory - Get from smsfactory.co.za
SMS_FACTORY_API_KEY=<your-api-key>
SMS_FACTORY_API_SECRET=<your-api-secret>
SMS_FACTORY_API_URL=https://api.smsfactory.co.za
SMS_FACTORY_SENDER_ID=DigiLead

# Redis (optional)
REDIS_URL=redis://localhost:6379

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<your-email>
SMTP_PASS=<your-app-password>
SMTP_FROM=noreply@digilead.co.za
```

**frontend/.env.local:**
```bash
# API URL - Public, safe to commit
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Analytics (optional)
NEXT_PUBLIC_GA_ID=<your-ga-id>
```

### Production (Render Environment Variables)

**Set in Render Dashboard - NEVER in code:**

```bash
# Database
DATABASE_URL=<from-neon-dashboard>

# JWT - Generate new for production
JWT_SECRET=<use-openssl-rand-base64-64>

# Application
NODE_ENV=production
PORT=3000
CORS_ORIGIN=<your-frontend-url>

# SMS Factory
SMS_FACTORY_API_KEY=<production-key>
SMS_FACTORY_API_SECRET=<production-secret>

# PayFast
PAYFAST_MERCHANT_ID=<from-payfast>
PAYFAST_MERCHANT_KEY=<from-payfast>
PAYFAST_PASSPHRASE=<from-payfast>
PAYFAST_MODE=live

# Monitoring
SENTRY_DSN=<from-sentry>
```

---

## 🛡️ Security Best Practices

### 1. Authentication & Authorization

**✅ DO:**
- Use bcrypt with salt rounds ≥ 10
- Implement JWT with short expiration (7 days max)
- Use refresh tokens for long sessions
- Implement rate limiting on auth endpoints
- Log all authentication attempts
- Use HTTPS only in production

**❌ DON'T:**
- Store passwords in plain text
- Use weak hashing algorithms (MD5, SHA1)
- Store JWT secrets in code
- Allow unlimited login attempts
- Use predictable user IDs

### 2. Database Security

**✅ DO:**
- Use parameterized queries (Prisma does this)
- Implement row-level security
- Use read-only connections where possible
- Regular backups (Neon does this)
- Monitor slow queries
- Use connection pooling

**❌ DON'T:**
- Concatenate SQL strings
- Expose database errors to users
- Use root database user
- Store sensitive data unencrypted
- Allow direct database access

### 3. API Security

**✅ DO:**
- Validate all input
- Sanitize output
- Use CORS properly
- Implement rate limiting
- Use API versioning
- Log all requests
- Return generic error messages

**❌ DON'T:**
- Trust client input
- Expose stack traces
- Allow unlimited requests
- Return detailed error messages
- Use GET for state-changing operations

### 4. Frontend Security

**✅ DO:**
- Sanitize user input
- Use Content Security Policy
- Implement CSRF protection
- Validate on both client and server
- Use HTTPS only
- Implement proper CORS

**❌ DON'T:**
- Store secrets in frontend code
- Trust client-side validation only
- Use eval() or innerHTML with user data
- Expose API keys in frontend
- Allow XSS vulnerabilities

---

## 🔍 Security Audit Checklist

### Code Review

```bash
# Check for hardcoded secrets
grep -r "password\s*=\s*['\"]" .
grep -r "api_key\s*=\s*['\"]" .
grep -r "secret\s*=\s*['\"]" .

# Check for exposed credentials
grep -r "postgresql://" . --exclude-dir=node_modules
grep -r "mongodb://" . --exclude-dir=node_modules
grep -r "redis://" . --exclude-dir=node_modules

# Check for TODO security items
grep -r "TODO.*security" . --exclude-dir=node_modules
grep -r "FIXME.*security" . --exclude-dir=node_modules
```

### Dependency Audit

```bash
# Backend
cd backend
npm audit
npm audit fix

# Frontend
cd frontend
npm audit
npm audit fix
```

### Environment Variables Audit

```bash
# Check .env files are in .gitignore
cat .gitignore | grep ".env"

# Verify no .env files in git
git ls-files | grep ".env"

# If found, remove immediately:
git rm --cached backend/.env
git commit -m "Remove .env from git"
```

---

## 🚀 Deployment Security

### Pre-Deployment Checklist

- [ ] All secrets in environment variables
- [ ] Strong JWT_SECRET generated
- [ ] Database credentials rotated
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Security headers configured
- [ ] Error logging configured (not exposed)
- [ ] Monitoring set up

### Post-Deployment Checklist

- [ ] Test authentication flow
- [ ] Verify CORS works correctly
- [ ] Check rate limiting works
- [ ] Verify HTTPS redirect
- [ ] Test error handling (no stack traces)
- [ ] Check security headers
- [ ] Monitor logs for issues

---

## 📊 Security Monitoring

### What to Monitor

1. **Failed Login Attempts**
   - Alert on > 5 failures from same IP
   - Alert on > 10 failures for same user

2. **API Rate Limiting**
   - Monitor rate limit hits
   - Alert on suspicious patterns

3. **Database Queries**
   - Monitor slow queries
   - Alert on unusual query patterns

4. **Error Rates**
   - Monitor 4xx/5xx errors
   - Alert on sudden spikes

5. **Resource Usage**
   - Monitor CPU/Memory
   - Alert on unusual spikes

### Tools

- **Sentry:** Error tracking and monitoring
- **UptimeRobot:** Uptime monitoring
- **Render Logs:** Application logs
- **Neon Dashboard:** Database monitoring

---

## 🆘 Incident Response

### If Security Breach Detected:

1. **Immediate Actions:**
   - Rotate all credentials
   - Review access logs
   - Identify affected users
   - Document everything

2. **Investigation:**
   - Check git history
   - Review server logs
   - Analyze database logs
   - Identify entry point

3. **Remediation:**
   - Fix vulnerability
   - Deploy patch
   - Notify affected users
   - Update security measures

4. **Post-Incident:**
   - Document lessons learned
   - Update security procedures
   - Implement additional monitoring
   - Train team on prevention

---

## 📚 Security Resources

### Generate Secure Secrets

```bash
# JWT Secret (64 bytes)
openssl rand -base64 64

# API Key (32 bytes)
openssl rand -hex 32

# Password (20 characters)
openssl rand -base64 20
```

### Security Headers (Helmet.js)

Already implemented in backend:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000

### Rate Limiting

Already implemented:
- 100 requests per 15 minutes per IP
- Configurable per endpoint

---

## ✅ Security Compliance

### POPIA Compliance

- [ ] Privacy policy published
- [ ] Cookie consent implemented
- [ ] Data export functionality
- [ ] Data deletion functionality
- [ ] User consent tracking
- [ ] Audit logging

### PCI DSS (for payments)

- [ ] Use PayFast (PCI compliant)
- [ ] Never store card details
- [ ] Use HTTPS only
- [ ] Implement proper logging
- [ ] Regular security audits

---

## 🎯 Security Roadmap

### Immediate (Week 1)
- [x] Remove exposed secrets from docs
- [ ] Rotate all production credentials
- [ ] Implement Sentry error tracking
- [ ] Set up security monitoring

### Short-term (Month 1)
- [ ] Security audit by third party
- [ ] Penetration testing
- [ ] Implement 2FA for admin users
- [ ] Add security headers testing

### Long-term (Month 3+)
- [ ] Regular security audits
- [ ] Bug bounty program
- [ ] Security training for team
- [ ] Compliance certifications

---

## 📞 Security Contacts

**Report Security Issues:**
- Email: security@digilead.co.za
- Response Time: < 24 hours
- Encryption: PGP key available

**Never:**
- Post security issues publicly
- Share vulnerabilities on social media
- Exploit vulnerabilities

---

**Remember:** Security is not a one-time task, it's an ongoing process. Review this document regularly and update as needed.

**Last Security Audit:** 2026-04-08  
**Next Scheduled Audit:** 2026-05-08
