#!/bin/bash

# API Testing Script for DigiLead
# Tests all endpoints and security measures

BASE_URL="http://localhost:5000/api"
FRONTEND_URL="http://localhost:3001"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to print test result
print_result() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
}

# Function to print section header
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local expected_status=$3
    local description=$4
    local data=$5
    local headers=$6
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint" \
            -H "Content-Type: application/json" \
            $headers \
            -d "$data")
    else
        response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint" \
            -H "Content-Type: application/json" \
            $headers)
    fi
    
    status_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$status_code" -eq "$expected_status" ]; then
        print_result 0 "$description (Status: $status_code)"
        return 0
    else
        print_result 1 "$description (Expected: $expected_status, Got: $status_code)"
        echo "Response: $body"
        return 1
    fi
}

# Start testing
echo -e "${YELLOW}╔════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║   DigiLead API & Security Test Suite  ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════╝${NC}"
echo ""
echo "Testing against: $BASE_URL"
echo "Started at: $(date)"
echo ""

# ============================================
# 1. HEALTH CHECK
# ============================================
print_header "1. Health Check"

test_endpoint "GET" "/health" 200 "Health endpoint should be accessible"

# ============================================
# 2. AUTHENTICATION TESTS
# ============================================
print_header "2. Authentication Tests"

# Test registration
test_endpoint "POST" "/auth/register" 201 "Register new user" \
    '{"email":"test'$(date +%s)'@test.com","password":"Test123!@#","firstName":"Test","lastName":"User","role":"AGENT"}'

# Test login with valid credentials
AGENT_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"agent@test.com","password":"password123"}')

AGENT_TOKEN=$(echo $AGENT_LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$AGENT_TOKEN" ]; then
    print_result 0 "Login with valid credentials (Agent)"
else
    print_result 1 "Login with valid credentials (Agent)"
fi

# Test login with invalid credentials
test_endpoint "POST" "/auth/login" 401 "Login with invalid credentials" \
    '{"email":"agent@test.com","password":"wrongpassword"}'

# Test login with missing fields
test_endpoint "POST" "/auth/login" 400 "Login with missing password" \
    '{"email":"agent@test.com"}'

# Get buyer token
BUYER_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"buyer@test.com","password":"password123"}')

BUYER_TOKEN=$(echo $BUYER_LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$BUYER_TOKEN" ]; then
    print_result 0 "Login with valid credentials (Buyer)"
fi

# Get admin token
ADMIN_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@test.com","password":"password123"}')

ADMIN_TOKEN=$(echo $ADMIN_LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$ADMIN_TOKEN" ]; then
    print_result 0 "Login with valid credentials (Admin)"
fi

# ============================================
# 3. AUTHORIZATION TESTS
# ============================================
print_header "3. Authorization Tests"

# Test accessing protected endpoint without token
test_endpoint "GET" "/leads/my-leads" 401 "Access protected endpoint without token"

# Test accessing protected endpoint with invalid token
test_endpoint "GET" "/leads/my-leads" 401 "Access protected endpoint with invalid token" \
    "" "-H 'Authorization: Bearer invalid_token'"

# Test role-based access - Agent trying to access buyer endpoint
test_endpoint "GET" "/leads/available" 403 "Agent accessing buyer-only endpoint" \
    "" "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test role-based access - Buyer trying to submit lead
test_endpoint "POST" "/leads" 403 "Buyer trying to submit lead" \
    '{"customerName":"Test","phoneNumber":"+27821234567","dealershipName":"Test Motors"}' \
    "-H 'Authorization: Bearer $BUYER_TOKEN'"

# ============================================
# 4. LEAD ENDPOINTS
# ============================================
print_header "4. Lead Endpoints"

# Test duplicate check endpoint
test_endpoint "POST" "/leads/check-duplicate" 200 "Check for duplicates" \
    '{"phoneNumber":"+27821234567","customerName":"Test Customer","dealershipName":"Test Motors"}' \
    "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test submit lead with valid data
LEAD_RESPONSE=$(curl -s -X POST "$BASE_URL/leads" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $AGENT_TOKEN" \
    -d '{"customerName":"Test Customer","phoneNumber":"+27829999999","dealershipName":"Test Motors","email":"test@test.com","consentGiven":true,"dataAccuracyConfirmed":true}')

if echo "$LEAD_RESPONSE" | grep -q "lead"; then
    print_result 0 "Submit lead with valid data"
    LEAD_ID=$(echo $LEAD_RESPONSE | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
else
    print_result 1 "Submit lead with valid data"
fi

# Test submit lead without required fields
test_endpoint "POST" "/leads" 400 "Submit lead without required fields" \
    '{"customerName":"Test"}' \
    "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test get my leads
test_endpoint "GET" "/leads/my-leads" 200 "Get agent's leads" \
    "" "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test get available leads (as buyer)
test_endpoint "GET" "/leads/available" 200 "Get available leads (Buyer)" \
    "" "-H 'Authorization: Bearer $BUYER_TOKEN'"

# ============================================
# 5. BULK PURCHASE ENDPOINTS
# ============================================
print_header "5. Bulk Purchase Endpoints"

# Test get filter options
test_endpoint "GET" "/leads/bulk/filter-options" 200 "Get bulk purchase filter options" \
    "" "-H 'Authorization: Bearer $BUYER_TOKEN'"

# Test bulk purchase preview
test_endpoint "POST" "/leads/bulk/preview" 200 "Preview bulk purchase" \
    '{"minScore":70,"maxPrice":200,"limit":10}' \
    "-H 'Authorization: Bearer $BUYER_TOKEN'"

# Test bulk purchase history
test_endpoint "GET" "/leads/bulk/history" 200 "Get bulk purchase history" \
    "" "-H 'Authorization: Bearer $BUYER_TOKEN'"

# Test agent trying to access bulk purchase (should fail)
test_endpoint "POST" "/leads/bulk/preview" 403 "Agent trying to access bulk purchase" \
    '{"minScore":70,"maxPrice":200,"limit":10}' \
    "-H 'Authorization: Bearer $AGENT_TOKEN'"

# ============================================
# 6. WALLET ENDPOINTS
# ============================================
print_header "6. Wallet Endpoints"

# Test get balance
test_endpoint "GET" "/wallet/balance" 200 "Get wallet balance" \
    "" "-H 'Authorization: Bearer $BUYER_TOKEN'"

# Test get transactions
test_endpoint "GET" "/wallet/transactions" 200 "Get wallet transactions" \
    "" "-H 'Authorization: Bearer $BUYER_TOKEN'"

# ============================================
# 7. ADMIN ENDPOINTS
# ============================================
print_header "7. Admin Endpoints"

# Test get users (admin only)
test_endpoint "GET" "/admin/users" 200 "Get users (Admin)" \
    "" "-H 'Authorization: Bearer $ADMIN_TOKEN'"

# Test get users (non-admin should fail)
test_endpoint "GET" "/admin/users" 403 "Get users (Non-admin)" \
    "" "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test get disputes
test_endpoint "GET" "/admin/disputes" 200 "Get disputes (Admin)" \
    "" "-H 'Authorization: Bearer $ADMIN_TOKEN'"

# Test get system stats
test_endpoint "GET" "/admin/stats" 200 "Get system stats (Admin)" \
    "" "-H 'Authorization: Bearer $ADMIN_TOKEN'"

# ============================================
# 8. SECURITY TESTS
# ============================================
print_header "8. Security Tests"

# Test SQL injection in login
test_endpoint "POST" "/auth/login" 401 "SQL injection attempt in login" \
    '{"email":"admin@test.com OR 1=1--","password":"anything"}'

# Test XSS in registration
test_endpoint "POST" "/auth/register" 400 "XSS attempt in registration" \
    '{"email":"<script>alert(1)</script>@test.com","password":"Test123!","firstName":"<script>","lastName":"alert(1)</script>","role":"AGENT"}'

# Test NoSQL injection
test_endpoint "POST" "/auth/login" 400 "NoSQL injection attempt" \
    '{"email":{"$ne":null},"password":{"$ne":null}}'

# Test path traversal
test_endpoint "GET" "/../../../etc/passwd" 404 "Path traversal attempt"

# Test CORS headers
CORS_RESPONSE=$(curl -s -I -X OPTIONS "$BASE_URL/auth/login" \
    -H "Origin: http://malicious-site.com" \
    -H "Access-Control-Request-Method: POST")

if echo "$CORS_RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
    print_result 0 "CORS headers present"
else
    print_result 1 "CORS headers missing"
fi

# Test rate limiting (make multiple rapid requests)
echo -n "Testing rate limiting... "
RATE_LIMIT_FAILED=0
for i in {1..20}; do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/auth/login" \
        -H "Content-Type: application/json" \
        -d '{"email":"test@test.com","password":"test"}')
    if [ "$STATUS" -eq 429 ]; then
        RATE_LIMIT_FAILED=1
        break
    fi
done

if [ $RATE_LIMIT_FAILED -eq 1 ]; then
    print_result 0 "Rate limiting is working (got 429 status)"
else
    print_result 1 "Rate limiting not triggered after 20 requests"
fi

# Test security headers
SECURITY_HEADERS=$(curl -s -I "$BASE_URL/health")

if echo "$SECURITY_HEADERS" | grep -q "X-Content-Type-Options"; then
    print_result 0 "X-Content-Type-Options header present"
else
    print_result 1 "X-Content-Type-Options header missing"
fi

if echo "$SECURITY_HEADERS" | grep -q "X-Frame-Options"; then
    print_result 0 "X-Frame-Options header present"
else
    print_result 1 "X-Frame-Options header missing"
fi

# ============================================
# 9. INPUT VALIDATION TESTS
# ============================================
print_header "9. Input Validation Tests"

# Test invalid email format
test_endpoint "POST" "/auth/register" 400 "Invalid email format" \
    '{"email":"notanemail","password":"Test123!","firstName":"Test","lastName":"User","role":"AGENT"}'

# Test weak password
test_endpoint "POST" "/auth/register" 400 "Weak password" \
    '{"email":"test@test.com","password":"123","firstName":"Test","lastName":"User","role":"AGENT"}'

# Test invalid phone number format
test_endpoint "POST" "/leads" 400 "Invalid phone number format" \
    '{"customerName":"Test","phoneNumber":"123","dealershipName":"Test Motors","consentGiven":true,"dataAccuracyConfirmed":true}' \
    "-H 'Authorization: Bearer $AGENT_TOKEN'"

# Test negative values
test_endpoint "POST" "/leads/bulk/preview" 400 "Negative values in filters" \
    '{"minScore":-10,"maxPrice":-100}' \
    "-H 'Authorization: Bearer $BUYER_TOKEN'"

# ============================================
# 10. ERROR HANDLING TESTS
# ============================================
print_header "10. Error Handling Tests"

# Test non-existent endpoint
test_endpoint "GET" "/nonexistent" 404 "Non-existent endpoint"

# Test invalid JSON
INVALID_JSON_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{invalid json}')

INVALID_JSON_STATUS=$(echo "$INVALID_JSON_RESPONSE" | tail -n1)

if [ "$INVALID_JSON_STATUS" -eq 400 ]; then
    print_result 0 "Invalid JSON handling"
else
    print_result 1 "Invalid JSON handling (Expected 400, got $INVALID_JSON_STATUS)"
fi

# Test malformed request
test_endpoint "POST" "/auth/login" 400 "Malformed request body" \
    'not json at all'

# ============================================
# SUMMARY
# ============================================
print_header "Test Summary"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
