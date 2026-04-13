#!/bin/bash

# DigiLead Security Audit Script
# Run this before committing code

echo "🔍 Running Security Audit..."
echo ""

# Check for hardcoded secrets
echo "1. Checking for hardcoded secrets..."
if grep -r "password\s*=\s*['\"]" . --exclude-dir=node_modules --exclude-dir=.git --exclude="*.sh" | grep -v ".env.example"; then
    echo "❌ Found hardcoded passwords!"
    exit 1
else
    echo "✅ No hardcoded passwords found"
fi

# Check for exposed API keys
echo ""
echo "2. Checking for exposed API keys..."
if grep -r "api_key\s*=\s*['\"]" . --exclude-dir=node_modules --exclude-dir=.git --exclude="*.sh" | grep -v ".env.example"; then
    echo "❌ Found exposed API keys!"
    exit 1
else
    echo "✅ No exposed API keys found"
fi

# Check for database URLs
echo ""
echo "3. Checking for exposed database URLs..."
if grep -r "postgresql://.*:.*@" . --exclude-dir=node_modules --exclude-dir=.git --exclude="*.sh" --exclude="*.md"; then
    echo "❌ Found exposed database URLs!"
    exit 1
else
    echo "✅ No exposed database URLs found"
fi

# Check .env files are in .gitignore
echo ""
echo "4. Checking .gitignore configuration..."
if grep -q "\.env" .gitignore && grep -q "\.env" backend/.gitignore; then
    echo "✅ .env files properly ignored"
else
    echo "❌ .env files not in .gitignore!"
    exit 1
fi

# Check for .env files in git
echo ""
echo "5. Checking for .env files in git..."
if git ls-files | grep -q "\.env$"; then
    echo "❌ .env files found in git!"
    echo "Run: git rm --cached backend/.env"
    exit 1
else
    echo "✅ No .env files in git"
fi

# Run npm audit
echo ""
echo "6. Running npm audit..."
cd backend && npm audit --audit-level=high
BACKEND_AUDIT=$?
cd ../frontend && npm audit --audit-level=high
FRONTEND_AUDIT=$?
cd ..

if [ $BACKEND_AUDIT -ne 0 ] || [ $FRONTEND_AUDIT -ne 0 ]; then
    echo "⚠️  Security vulnerabilities found in dependencies"
    echo "Run: npm audit fix"
else
    echo "✅ No high-severity vulnerabilities"
fi

echo ""
echo "🎉 Security audit complete!"
echo ""
echo "Next steps:"
echo "1. Review any warnings above"
echo "2. Run 'npm audit fix' if needed"
echo "3. Commit your code"
