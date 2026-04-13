# Duplicate Prevention - Real-World Examples

## Scenario 1: Exact Duplicate (Blocked)

### Agent Action
Agent tries to submit the same customer to the same dealership twice.

### Request
```json
{
  "customerName": "Thabo Mbeki",
  "phoneNumber": "082-123-4567",
  "dealershipName": "AutoTrader Motors",
  "customerEmail": "thabo@email.com"
}
```

### System Response
```json
{
  "error": "This customer has already been submitted to AutoTrader Motors. Duplicate submissions are not allowed.",
  "isDuplicate": true,
  "duplicateType": "SAME_DEALERSHIP",
  "canSubmit": false,
  "existingLead": {
    "id": "lead_123",
    "customerName": "Thabo Mbeki",
    "phoneNumber": "082-123-4567",
    "dealershipName": "AutoTrader Motors",
    "status": "AVAILABLE",
    "createdAt": "2026-04-01T10:00:00Z"
  }
}
```

### UI Display
```
❌ Duplicate Submission Blocked

This customer has already been submitted to AutoTrader Motors. 
Duplicate submissions are not allowed.

Existing Lead Details:
Customer: Thabo Mbeki
Phone: 082-123-4567
Dealership: AutoTrader Motors
Status: AVAILABLE
Submitted: Apr 01, 2026

[Close]
```

### Agent Violation Record
```json
{
  "agentId": "agent_001",
  "type": "EXACT_DUPLICATE",
  "severity": "HIGH",
  "penaltyPoints": 10,
  "phoneNumber": "082-123-4567",
  "description": "Duplicate submission attempt detected"
}
```

---

## Scenario 2: Cooldown Period (Blocked)

### Agent Action
Agent tries to submit same customer to different dealership within 90 days.

### Request
```json
{
  "customerName": "Sipho Ndlovu",
  "phoneNumber": "083-987-6543",
  "dealershipName": "Cars.co.za Dealers"
}
```

### Previous Submission
- Phone: 083-987-6543
- Dealership: Premium Auto Sales
- Date: 2026-03-15 (26 days ago)
- Status: SOLD

### System Response
```json
{
  "error": "This customer was recently submitted. Please wait until June 13, 2026 before submitting again.",
  "isDuplicate": true,
  "duplicateType": "COOLDOWN",
  "canSubmit": false,
  "cooldownEndsAt": "2026-06-13T00:00:00Z",
  "existingLead": {
    "customerName": "Sipho Ndlovu",
    "phoneNumber": "083-987-6543",
    "dealershipName": "Premium Auto Sales",
    "status": "SOLD",
    "createdAt": "2026-03-15T10:00:00Z"
  }
}
```

### UI Display
```
⚠️ Cooldown Period Active

This customer was recently submitted. Please wait until 
June 13, 2026 before submitting again.

Existing Lead Details:
Customer: Sipho Ndlovu
Phone: 083-987-6543
Dealership: Premium Auto Sales
Status: SOLD
Submitted: Mar 15, 2026

⚠️ Cooldown ends: June 13, 2026

[Close] [Contact Support]
```

---

## Scenario 3: Similar Phone Number (Warning)

### Agent Action
Agent submits lead with phone number that's 1 digit different from existing lead.

### Request
```json
{
  "customerName": "John Smith",
  "phoneNumber": "082-555-1234",
  "dealershipName": "Durban Motors"
}
```

### Existing Lead
- Phone: 082-555-1235 (last digit different)
- Customer: Jon Smith
- Dealership: Cape Town Auto
- Date: 2026-04-05

### System Response
```json
{
  "isDuplicate": true,
  "duplicateType": "SIMILAR_PHONE",
  "canSubmit": true,
  "requiresConfirmation": true,
  "message": "A similar phone number was found. Please confirm this is a different customer.",
  "existingLead": {
    "customerName": "Jon Smith",
    "phoneNumber": "082-555-1235",
    "dealershipName": "Cape Town Auto",
    "status": "AVAILABLE",
    "createdAt": "2026-04-05T14:30:00Z"
  }
}
```

### UI Display
```
⚠️ Similar Phone Number Found

A similar phone number was found. Please confirm this is 
a different customer.

Existing Lead Details:
Customer: Jon Smith
Phone: 082-555-1235
Dealership: Cape Town Auto
Status: AVAILABLE
Submitted: Apr 05, 2026

ℹ️ Note: The phone numbers are similar but not identical. 
This could be a typo or a different person. Please verify 
before continuing.

[Cancel Submission] [Confirm & Continue]
```

### If Agent Confirms
Lead is submitted with `confirmDuplicate: true` flag.

---

## Scenario 4: Similar Name (Warning)

### Agent Action
Agent submits lead with name similar to existing customer.

### Request
```json
{
  "customerName": "Nomsa Dlamini",
  "phoneNumber": "084-111-2222",
  "dealershipName": "Johannesburg Auto"
}
```

### Existing Lead
- Customer: Nomsa Dlaminy (typo in last name)
- Phone: 084-111-3333
- Dealership: Pretoria Motors
- Date: 2026-04-08

### System Response
```json
{
  "isDuplicate": true,
  "duplicateType": "SIMILAR_NAME",
  "canSubmit": true,
  "requiresConfirmation": true,
  "message": "A customer with a similar name was found. Please confirm this is a different person.",
  "existingLead": {
    "customerName": "Nomsa Dlaminy",
    "phoneNumber": "084-111-3333",
    "dealershipName": "Pretoria Motors",
    "status": "VERIFIED",
    "createdAt": "2026-04-08T09:00:00Z"
  }
}
```

### UI Display
```
⚠️ Similar Customer Name Found

A customer with a similar name was found. Please confirm 
this is a different person.

Existing Lead Details:
Customer: Nomsa Dlaminy
Phone: 084-111-3333
Dealership: Pretoria Motors
Status: VERIFIED
Submitted: Apr 08, 2026

ℹ️ Note: A customer with a similar name exists. This could 
be the same person or a family member. Please verify before 
continuing.

[Cancel Submission] [Confirm & Continue]
```

---

## Scenario 5: Rejected Lead Resubmission (Allowed)

### Agent Action
Agent resubmits a lead that was previously rejected, after 30 days.

### Request
```json
{
  "customerName": "Peter van Wyk",
  "phoneNumber": "085-222-3333",
  "dealershipName": "Western Cape Motors"
}
```

### Previous Submission
- Phone: 085-222-3333
- Status: REJECTED (customer declined consent)
- Date: 2026-03-01 (40 days ago)

### System Response
```json
{
  "isDuplicate": false,
  "canSubmit": true,
  "message": "No duplicates found"
}
```

### Result
✅ Lead submitted successfully (rejected leads have shorter 30-day cooldown)

---

## Scenario 6: Phone Number Normalization

### Different Formats, Same Number

All these are detected as duplicates:
```
082-123-4567
0821234567
+27821234567
27821234567
082 123 4567
(082) 123-4567
```

### Normalization Process
```typescript
Input:  "+27 82-123-4567"
Step 1: Remove non-digits → "27821234567"
Step 2: Remove country code → "0821234567"
Step 3: Remove leading zero → "821234567"
Hash:   "sha256(821234567)" → "abc123..."
```

---

## Scenario 7: Agent Violation Tracking

### Agent with Multiple Violations

```json
{
  "agentId": "agent_005",
  "violations": [
    {
      "type": "EXACT_DUPLICATE",
      "severity": "HIGH",
      "penaltyPoints": 10,
      "phoneNumber": "082-111-2222",
      "createdAt": "2026-04-10T10:00:00Z"
    },
    {
      "type": "COOLDOWN_VIOLATION",
      "severity": "MEDIUM",
      "penaltyPoints": 5,
      "phoneNumber": "083-333-4444",
      "createdAt": "2026-04-08T14:30:00Z"
    },
    {
      "type": "EXACT_DUPLICATE",
      "severity": "HIGH",
      "penaltyPoints": 10,
      "phoneNumber": "084-555-6666",
      "createdAt": "2026-04-05T09:15:00Z"
    }
  ],
  "totalCount": 3,
  "last30Days": 3,
  "penaltyPoints": 25
}
```

### Admin Alert
```
⚠️ Agent Violation Alert

Agent: John Doe (agent_005)
Violations (Last 30 days): 3
Penalty Points: 25
Status: Warning

Recent Violations:
• Apr 10: Exact duplicate (082-111-2222) - 10 pts
• Apr 08: Cooldown violation (083-333-4444) - 5 pts
• Apr 05: Exact duplicate (084-555-6666) - 10 pts

Recommended Action: Send warning email

[View Details] [Send Warning] [Suspend Agent]
```

---

## Scenario 8: Bulk Purchase Duplicate Handling

### Bulk Purchase Request
Agent submits 50 leads, 3 are duplicates.

### Processing
```json
{
  "totalSubmitted": 50,
  "processed": 47,
  "duplicates": 3,
  "duplicateDetails": [
    {
      "phoneNumber": "082-111-2222",
      "reason": "EXACT_DUPLICATE",
      "existingLeadId": "lead_789"
    },
    {
      "phoneNumber": "083-333-4444",
      "reason": "COOLDOWN",
      "cooldownEndsAt": "2026-06-15"
    },
    {
      "phoneNumber": "084-555-6666",
      "reason": "SAME_DEALERSHIP",
      "existingLeadId": "lead_456"
    }
  ]
}
```

### Agent Notification
```
Bulk Submission Complete

✅ Successfully submitted: 47 leads
❌ Duplicates skipped: 3 leads

Duplicate Details:
• 082-111-2222: Already submitted to this dealership
• 083-333-4444: In cooldown period until Jun 15
• 084-555-6666: Exact duplicate found

[View Report] [Download CSV]
```

---

## API Integration Examples

### Pre-Submission Check (Real-time)
```javascript
// Frontend: Check as user types phone number
const checkDuplicate = async (phoneNumber, customerName, dealershipName) => {
  const response = await api.post('/leads/check-duplicate', {
    phoneNumber,
    customerName,
    dealershipName
  });
  
  if (response.data.isDuplicate && !response.data.canSubmit) {
    showBlockedModal(response.data);
  } else if (response.data.requiresConfirmation) {
    showWarningModal(response.data);
  }
};
```

### Submit with Confirmation
```javascript
// After user confirms warning
const submitLead = async (leadData, confirmed = false) => {
  try {
    const response = await api.post('/leads', {
      ...leadData,
      confirmDuplicate: confirmed
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      // Requires confirmation
      const confirm = await showConfirmationDialog(error.response.data);
      if (confirm) {
        return submitLead(leadData, true);
      }
    }
    throw error;
  }
};
```

---

## Database Queries

### Find Exact Duplicate
```sql
SELECT * FROM "Lead"
WHERE "phoneNumber" LIKE '%821234567%'
  AND "dealershipName" = 'AutoTrader Motors'
  AND "status" IN ('SUBMITTED', 'VERIFIED', 'AVAILABLE', 'SOLD')
ORDER BY "createdAt" DESC
LIMIT 1;
```

### Find Similar Phone Numbers
```sql
SELECT * FROM "Lead"
WHERE "status" IN ('SUBMITTED', 'VERIFIED', 'AVAILABLE', 'SOLD')
  AND "createdAt" >= NOW() - INTERVAL '90 days'
  AND levenshtein("phoneNumber", '0821234567') <= 2;
```

### Agent Violation Summary
```sql
SELECT 
  "agentId",
  COUNT(*) as violation_count,
  SUM("penaltyPoints") as total_penalty,
  MAX("createdAt") as last_violation
FROM "AgentViolation"
WHERE "createdAt" >= NOW() - INTERVAL '30 days'
GROUP BY "agentId"
HAVING COUNT(*) >= 3
ORDER BY violation_count DESC;
```

---

## Configuration Examples

### Strict Mode (High Security)
```typescript
{
  COOLDOWN_PERIOD_DAYS: 180,  // 6 months
  REJECTED_LEAD_COOLDOWN_DAYS: 60,
  MAX_DUPLICATES_PER_MONTH: 1,
  DUPLICATE_PENALTY_POINTS: 20,
  AUTO_SUSPEND_THRESHOLD: 3,
  ALLOW_CROSS_DEALERSHIP: false
}
```

### Lenient Mode (More Flexible)
```typescript
{
  COOLDOWN_PERIOD_DAYS: 30,
  REJECTED_LEAD_COOLDOWN_DAYS: 7,
  MAX_DUPLICATES_PER_MONTH: 5,
  DUPLICATE_PENALTY_POINTS: 5,
  AUTO_SUSPEND_THRESHOLD: 10,
  ALLOW_CROSS_DEALERSHIP: true
}
```

### Balanced Mode (Recommended)
```typescript
{
  COOLDOWN_PERIOD_DAYS: 90,
  REJECTED_LEAD_COOLDOWN_DAYS: 30,
  MAX_DUPLICATES_PER_MONTH: 3,
  DUPLICATE_PENALTY_POINTS: 10,
  AUTO_SUSPEND_THRESHOLD: 5,
  ALLOW_CROSS_DEALERSHIP: false
}
```
