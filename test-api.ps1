# API Testing Script for DigiLead (PowerShell)
# Tests all endpoints and security measures

$BaseURL = "http://localhost:5000/api"
$FrontendURL = "http://localhost:3001"

# Test counters
$script:TotalTests = 0
$script:PassedTests = 0
$script:FailedTests = 0

# Function to print test result
function Print-Result {
    param($Success, $Description)
    $script:TotalTests++
    if ($Success) {
        Write-Host "✓ PASS: $Description" -ForegroundColor Green
        $script:PassedTests++
    } else {
        Write-Host "✗ FAIL: $Description" -ForegroundColor Red
        $script:FailedTests++
    }
}

# Function to print section header
function Print-Header {
    param($Title)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host $Title -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
}

# Function to test endpoint
function Test-Endpoint {
    param(
        [string]$Method,
        [string]$Endpoint,
        [int]$ExpectedStatus,
        [string]$Description,
        [string]$Body = $null,
        [hashtable]$Headers = @{}
    )
    
    try {
        $uri = "$BaseURL$Endpoint"
        $Headers['Content-Type'] = 'application/json'
        
        $params = @{
            Uri = $uri
            Method = $Method
            Headers = $Headers
            ErrorAction = 'Stop'
        }
        
        if ($Body) {
            $params['Body'] = $Body
        }
        
        try {
            $response = Invoke-WebRequest @params
            $statusCode = $response.StatusCode
        } catch {
            $statusCode = $_.Exception.Response.StatusCode.value__
        }
        
        if ($statusCode -eq $ExpectedStatus) {
            Print-Result $true "$Description (Status: $statusCode)"
            return $true
        } else {
            Print-Result $false "$Description (Expected: $ExpectedStatus, Got: $statusCode)"
            return $false
        }
    } catch {
        Print-Result $false "$Description (Error: $($_.Exception.Message))"
        return $false
    }
}

# Start testing
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Yellow
Write-Host "║   DigiLead API & Security Test Suite  ║" -ForegroundColor Yellow
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Yellow
Write-Host ""
Write-Host "Testing against: $BaseURL"
Write-Host "Started at: $(Get-Date)"
Write-Host ""

# ============================================
# 1. HEALTH CHECK
# ============================================
Print-Header "1. Health Check"

Test-Endpoint -Method "GET" -Endpoint "/health" -ExpectedStatus 200 -Description "Health endpoint should be accessible"

# ============================================
# 2. AUTHENTICATION TESTS
# ============================================
Print-Header "2. Authentication Tests"

# Test registration
$timestamp = [DateTimeOffset]::Now.ToUnixTimeSeconds()
$registerBody = @{
    email = "test$timestamp@test.com"
    password = "Test123!@#"
    firstName = "Test"
    lastName = "User"
    role = "AGENT"
} | ConvertTo-Json

Test-Endpoint -Method "POST" -Endpoint "/auth/register" -ExpectedStatus 201 -Description "Register new user" -Body $registerBody

# Test login with valid credentials (Agent)
$agentLoginBody = @{
    email = "agent@test.com"
    password = "password123"
} | ConvertTo-Json

try {
    $agentResponse = Invoke-RestMethod -Uri "$BaseURL/auth/login" -Method POST -Body $agentLoginBody -ContentType "application/json"
    $script:AgentToken = $agentResponse.token
    Print-Result ($null -ne $script:AgentToken) "Login with valid credentials (Agent)"
} catch {
    Print-Result $false "Login with valid credentials (Agent)"
}

# Test login with invalid credentials
$invalidLoginBody = @{
    email = "agent@test.com"
    password = "wrongpassword"
} | ConvertTo-Json

Test-Endpoint -Method "POST" -Endpoint "/auth/login" -ExpectedStatus 401 -Description "Login with invalid credentials" -Body $invalidLoginBody

# Test login with missing fields
$missingFieldBody = @{
    email = "agent@test.com"
} | ConvertTo-Json

Test-Endpoint -Method "POST" -Endpoint "/auth/login" -ExpectedStatus 400 -Description "Login with missing password" -Body $missingFieldBody

# Get buyer token
$buyerLoginBody = @{
    email = "buyer@test.com"
    password = "password123"
} | ConvertTo-Json

try {
    $buyerResponse = Invoke-RestMethod -Uri "$BaseURL/auth/login" -Method POST -Body $buyerLoginBody -ContentType "application/json"
    $script:BuyerToken = $buyerResponse.token
    Print-Result ($null -ne $script:BuyerToken) "Login with valid credentials (Buyer)"
} catch {
    Print-Result $false "Login with valid credentials (Buyer)"
}

# Get admin token
$adminLoginBody = @{
    email = "admin@test.com"
    password = "password123"
} | ConvertTo-Json

try {
    $adminResponse = Invoke-RestMethod -Uri "$BaseURL/auth/login" -Method POST -Body $adminLoginBody -ContentType "application/json"
    $script:AdminToken = $adminResponse.token
    Print-Result ($null -ne $script:AdminToken) "Login with valid credentials (Admin)"
} catch {
    Print-Result $false "Login with valid credentials (Admin)"
}

# ============================================
# 3. AUTHORIZATION TESTS
# ============================================
Print-Header "3. Authorization Tests"

# Test accessing protected endpoint without token
Test-Endpoint -Method "GET" -Endpoint "/leads/my-leads" -ExpectedStatus 401 -Description "Access protected endpoint without token"

# Test accessing protected endpoint with invalid token
Test-Endpoint -Method "GET" -Endpoint "/leads/my-leads" -ExpectedStatus 401 -Description "Access protected endpoint with invalid token" -Headers @{Authorization = "Bearer invalid_token"}

# Test role-based access - Agent trying to access buyer endpoint
if ($script:AgentToken) {
    Test-Endpoint -Method "GET" -Endpoint "/leads/available" -ExpectedStatus 403 -Description "Agent accessing buyer-only endpoint" -Headers @{Authorization = "Bearer $($script:AgentToken)"}
}

# Test role-based access - Buyer trying to submit lead
if ($script:BuyerToken) {
    $leadBody = @{
        customerName = "Test"
        phoneNumber = "+27821234567"
        dealershipName = "Test Motors"
    } | ConvertTo-Json
    
    Test-Endpoint -Method "POST" -Endpoint "/leads" -ExpectedStatus 403 -Description "Buyer trying to submit lead" -Body $leadBody -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
}

# ============================================
# 4. LEAD ENDPOINTS
# ============================================
Print-Header "4. Lead Endpoints"

if ($script:AgentToken) {
    # Test duplicate check endpoint
    $duplicateCheckBody = @{
        phoneNumber = "+27821234567"
        customerName = "Test Customer"
        dealershipName = "Test Motors"
    } | ConvertTo-Json
    
    Test-Endpoint -Method "POST" -Endpoint "/leads/check-duplicate" -ExpectedStatus 200 -Description "Check for duplicates" -Body $duplicateCheckBody -Headers @{Authorization = "Bearer $($script:AgentToken)"}
    
    # Test submit lead with valid data
    $submitLeadBody = @{
        customerName = "Test Customer"
        phoneNumber = "+27829999999"
        dealershipName = "Test Motors"
        email = "test@test.com"
        consentGiven = $true
        dataAccuracyConfirmed = $true
    } | ConvertTo-Json
    
    try {
        $leadResponse = Invoke-RestMethod -Uri "$BaseURL/leads" -Method POST -Body $submitLeadBody -ContentType "application/json" -Headers @{Authorization = "Bearer $($script:AgentToken)"}
        Print-Result ($null -ne $leadResponse.lead) "Submit lead with valid data"
    } catch {
        Print-Result $false "Submit lead with valid data"
    }
    
    # Test submit lead without required fields
    $invalidLeadBody = @{
        customerName = "Test"
    } | ConvertTo-Json
    
    Test-Endpoint -Method "POST" -Endpoint "/leads" -ExpectedStatus 400 -Description "Submit lead without required fields" -Body $invalidLeadBody -Headers @{Authorization = "Bearer $($script:AgentToken)"}
    
    # Test get my leads
    Test-Endpoint -Method "GET" -Endpoint "/leads/my-leads" -ExpectedStatus 200 -Description "Get agent's leads" -Headers @{Authorization = "Bearer $($script:AgentToken)"}
}

# Test get available leads (as buyer)
if ($script:BuyerToken) {
    Test-Endpoint -Method "GET" -Endpoint "/leads/available" -ExpectedStatus 200 -Description "Get available leads (Buyer)" -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
}

# ============================================
# 5. BULK PURCHASE ENDPOINTS
# ============================================
Print-Header "5. Bulk Purchase Endpoints"

if ($script:BuyerToken) {
    # Test get filter options
    Test-Endpoint -Method "GET" -Endpoint "/leads/bulk/filter-options" -ExpectedStatus 200 -Description "Get bulk purchase filter options" -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
    
    # Test bulk purchase preview
    $bulkPreviewBody = @{
        minScore = 70
        maxPrice = 200
        limit = 10
    } | ConvertTo-Json
    
    Test-Endpoint -Method "POST" -Endpoint "/leads/bulk/preview" -ExpectedStatus 200 -Description "Preview bulk purchase" -Body $bulkPreviewBody -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
    
    # Test bulk purchase history
    Test-Endpoint -Method "GET" -Endpoint "/leads/bulk/history" -ExpectedStatus 200 -Description "Get bulk purchase history" -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
}

# Test agent trying to access bulk purchase (should fail)
if ($script:AgentToken) {
    $bulkPreviewBody = @{
        minScore = 70
        maxPrice = 200
        limit = 10
    } | ConvertTo-Json
    
    Test-Endpoint -Method "POST" -Endpoint "/leads/bulk/preview" -ExpectedStatus 403 -Description "Agent trying to access bulk purchase" -Body $bulkPreviewBody -Headers @{Authorization = "Bearer $($script:AgentToken)"}
}

# ============================================
# 6. WALLET ENDPOINTS
# ============================================
Print-Header "6. Wallet Endpoints"

if ($script:BuyerToken) {
    # Test get balance
    Test-Endpoint -Method "GET" -Endpoint "/wallet/balance" -ExpectedStatus 200 -Description "Get wallet balance" -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
    
    # Test get transactions
    Test-Endpoint -Method "GET" -Endpoint "/wallet/transactions" -ExpectedStatus 200 -Description "Get wallet transactions" -Headers @{Authorization = "Bearer $($script:BuyerToken)"}
}

# ============================================
# 7. ADMIN ENDPOINTS
# ============================================
Print-Header "7. Admin Endpoints"

if ($script:AdminToken) {
    # Test get users (admin only)
    Test-Endpoint -Method "GET" -Endpoint "/admin/users" -ExpectedStatus 200 -Description "Get users (Admin)" -Headers @{Authorization = "Bearer $($script:AdminToken)"}
    
    # Test get disputes
    Test-Endpoint -Method "GET" -Endpoint "/admin/disputes" -ExpectedStatus 200 -Description "Get disputes (Admin)" -Headers @{Authorization = "Bearer $($script:AdminToken)"}
    
    # Test get system stats
    Test-Endpoint -Method "GET" -Endpoint "/admin/stats" -ExpectedStatus 200 -Description "Get system stats (Admin)" -Headers @{Authorization = "Bearer $($script:AdminToken)"}
}

# Test get users (non-admin should fail)
if ($script:AgentToken) {
    Test-Endpoint -Method "GET" -Endpoint "/admin/users" -ExpectedStatus 403 -Description "Get users (Non-admin)" -Headers @{Authorization = "Bearer $($script:AgentToken)"}
}

# ============================================
# 8. SECURITY TESTS
# ============================================
Print-Header "8. Security Tests"

# Test SQL injection in login
$sqlInjectionBody = @{
    email = "admin@test.com OR 1=1--"
    password = "anything"
} | ConvertTo-Json

Test-Endpoint -Method "POST" -Endpoint "/auth/login" -ExpectedStatus 401 -Description "SQL injection attempt in login" -Body $sqlInjectionBody

# Test path traversal
Test-Endpoint -Method "GET" -Endpoint "/../../../etc/passwd" -ExpectedStatus 404 -Description "Path traversal attempt"

# Test non-existent endpoint
Test-Endpoint -Method "GET" -Endpoint "/nonexistent" -ExpectedStatus 404 -Description "Non-existent endpoint"

# ============================================
# SUMMARY
# ============================================
Print-Header "Test Summary"

Write-Host "Total Tests: $($script:TotalTests)" -ForegroundColor Cyan
Write-Host "Passed: $($script:PassedTests)" -ForegroundColor Green
Write-Host "Failed: $($script:FailedTests)" -ForegroundColor Red
Write-Host ""

if ($script:FailedTests -eq 0) {
    Write-Host "✓ All tests passed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "✗ Some tests failed" -ForegroundColor Red
    exit 1
}
