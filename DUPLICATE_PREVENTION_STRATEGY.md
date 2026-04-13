# Duplicate Lead Prevention Strategy

## Problem
Prevent agents from submitting the same customer/phone number multiple times to game the system or accidentally create duplicates.

## Multi-Layer Prevention Strategy

### Layer 1: Database Constraints
- Unique constraint on phone number + dealership combination
- Prevents exact duplicates at database level
- Immediate rejection with clear error message

### Layer 2: Fuzzy Matching
- Check for similar phone numbers (typos, formatting differences)
- Check for similar names (Levenshtein distance)
- Warn agent before submission if potential duplicate found

### Layer 3: Time-Based Rules
- Same phone number can't be submitted again within X days (e.g., 90 days)
- Exception: If previous lead was REJECTED, allow resubmission after 30 days
- Exception: If customer explicitly requests new quote from different dealership

### Layer 4: Agent Reputation Impact
- Submitting duplicates reduces agent score
- Repeated violations can lead to account suspension
- Track duplicate attempt rate per agent

### Layer 5: Admin Review Queue
- Suspicious submissions flagged for manual review
- Multiple submissions from same agent in short time
- High similarity to existing leads

## Implementation Details

### Database Schema Updates
```prisma
model Lead {
  // ... existing fields
  phoneNumberHash String  // Normalized phone hash for fast lookup
  duplicateCheckHash String @unique // Composite hash for duplicate detection
  
  @@index([phoneNumberHash])
  @@index([phoneNumber, dealershipName])
}

model DuplicateCheck {
  id              String   @id @default(uuid())
  phoneNumber     String
  phoneNumberHash String
  customerName    String
  agentId         String
  leadId          String?
  status          String   // ACTIVE, SOLD, REJECTED, EXPIRED
  expiresAt       DateTime
  createdAt       DateTime @default(now())
  
  @@index([phoneNumberHash])
  @@index([phoneNumber])
  @@index([agentId])
  @@index([status, expiresAt])
}

model AgentViolation {
  id          String   @id @default(uuid())
  agentId     String
  type        String   // DUPLICATE_SUBMISSION, FAKE_DATA, etc.
  severity    String   // LOW, MEDIUM, HIGH, CRITICAL
  description String   @db.Text
  leadId      String?
  penaltyApplied Boolean @default(false)
  createdAt   DateTime @default(now())
  
  @@index([agentId])
  @@index([type])
  @@index([createdAt])
}
```

### Duplicate Detection Service
```typescript
class DuplicateDetectionService {
  // Normalize phone number for comparison
  normalizePhone(phone: string): string
  
  // Check for exact duplicates
  checkExactDuplicate(phone: string, dealership: string): Promise<Lead | null>
  
  // Check for similar leads (fuzzy matching)
  checkSimilarLeads(phone: string, name: string): Promise<Lead[]>
  
  // Check if phone number is in cooldown period
  checkCooldownPeriod(phone: string): Promise<boolean>
  
  // Calculate similarity score between two names
  calculateNameSimilarity(name1: string, name2: string): number
  
  // Record duplicate attempt
  recordDuplicateAttempt(agentId: string, leadId: string): Promise<void>
}
```

## Business Rules

### Rule 1: Exact Duplicate Prevention
- **Check**: Same phone number + same dealership
- **Action**: Reject immediately
- **Message**: "This customer has already been submitted to this dealership"
- **Exception**: None

### Rule 2: Cross-Dealership Duplicate (90-day rule)
- **Check**: Same phone number + different dealership + within 90 days
- **Action**: Reject with explanation
- **Message**: "This customer was recently submitted to another dealership. Please wait 90 days or contact support."
- **Exception**: If previous lead status is REJECTED, allow after 30 days

### Rule 3: Similar Phone Number Detection
- **Check**: Phone numbers that differ by 1-2 digits
- **Examples**: 
  - 0821234567 vs 0821234568 (typo)
  - 0821234567 vs 0721234567 (wrong prefix)
- **Action**: Show warning, require confirmation
- **Message**: "A similar phone number exists. Are you sure this is a different customer?"

### Rule 4: Similar Name Detection
- **Check**: Names with >80% similarity (Levenshtein distance)
- **Examples**:
  - "John Smith" vs "Jon Smith"
  - "Thabo Mbeki" vs "Thabo Mbeke"
- **Action**: Show warning with existing lead details
- **Message**: "A customer with similar name exists. Please verify this is a different person."

### Rule 5: Agent Duplicate Limit
- **Check**: Agent submits >3 duplicates in 30 days
- **Action**: Temporary submission restriction + manual review
- **Penalty**: -10 points per duplicate on agent score

### Rule 6: Bulk Duplicate Prevention
- **Check**: In bulk submissions, check each lead against existing database
- **Action**: Skip duplicates, process unique leads only
- **Report**: Show which leads were skipped and why

## User Experience

### For Agents (Submission Flow)

#### Step 1: Pre-Submission Check
```
Agent enters phone number → Real-time duplicate check → Show warning if found
```

#### Step 2: Duplicate Warning Modal
```
⚠️ Potential Duplicate Detected

This phone number was previously submitted:
- Customer: John Smith
- Dealership: AutoTrader Motors
- Date: 2026-03-15
- Status: SOLD
- Agent: You

You cannot submit this lead again until: 2026-06-13

[Cancel] [Contact Support]
```

#### Step 3: Similar Lead Warning
```
⚠️ Similar Lead Found

A similar customer may already exist:
- Phone: 082-123-4568 (yours: 082-123-4567)
- Name: Jon Smith (yours: John Smith)
- Dealership: Different
- Date: 2026-04-01

Is this the same customer?
[Yes, Cancel Submission] [No, Continue]
```

### For Admins (Review Dashboard)

#### Duplicate Attempts Report
```
Agent: John Doe
Duplicate Attempts (Last 30 days): 5
Success Rate: 85%
Violation Score: 15 points

Recent Violations:
1. 2026-04-10: Duplicate phone (082-123-4567) - BLOCKED
2. 2026-04-08: Similar name match - WARNED
3. 2026-04-05: Duplicate phone (083-987-6543) - BLOCKED

Actions:
[View Details] [Suspend Agent] [Send Warning]
```

## API Endpoints

### Check for Duplicates (Pre-submission)
```
POST /api/leads/check-duplicate
Body: { phoneNumber, customerName, dealershipName }
Response: {
  isDuplicate: boolean,
  duplicateType: "EXACT" | "SIMILAR_PHONE" | "SIMILAR_NAME" | "COOLDOWN",
  existingLead: Lead | null,
  canSubmit: boolean,
  message: string,
  cooldownEndsAt: Date | null
}
```

### Get Agent Violation History
```
GET /api/agents/:agentId/violations
Response: {
  violations: AgentViolation[],
  totalCount: number,
  last30Days: number,
  penaltyPoints: number
}
```

## Configuration (Admin Settings)

```typescript
const DUPLICATE_PREVENTION_CONFIG = {
  // Time-based rules
  COOLDOWN_PERIOD_DAYS: 90,
  REJECTED_LEAD_COOLDOWN_DAYS: 30,
  
  // Similarity thresholds
  PHONE_SIMILARITY_THRESHOLD: 0.9, // 90% similar
  NAME_SIMILARITY_THRESHOLD: 0.8,  // 80% similar
  
  // Agent limits
  MAX_DUPLICATES_PER_MONTH: 3,
  DUPLICATE_PENALTY_POINTS: 10,
  AUTO_SUSPEND_THRESHOLD: 5, // duplicates in 30 days
  
  // Fuzzy matching
  ENABLE_FUZZY_PHONE_MATCHING: true,
  ENABLE_FUZZY_NAME_MATCHING: true,
  
  // Exceptions
  ALLOW_CROSS_DEALERSHIP: false, // Same customer, different dealership
  ALLOW_REJECTED_RESUBMISSION: true,
};
```

## Monitoring & Alerts

### Metrics to Track
1. Duplicate submission attempts per day
2. Duplicate rate by agent
3. False positive rate (legitimate submissions blocked)
4. Agent violation trends

### Alerts
- Alert admin when agent exceeds 3 duplicates in 7 days
- Alert when duplicate rate spikes (>10% of submissions)
- Weekly report of top violators

## Edge Cases & Exceptions

### Case 1: Legitimate Resubmission
**Scenario**: Customer was rejected, wants to try again with better info
**Solution**: Allow resubmission after 30 days with "RESUBMISSION" flag

### Case 2: Family Members
**Scenario**: Two people with same last name, similar phone numbers
**Solution**: Require additional verification (ID number, email)

### Case 3: Shared Phone Numbers
**Scenario**: Business phone used by multiple customers
**Solution**: Check additional fields (name, ID number, email)

### Case 4: Phone Number Recycling
**Scenario**: Phone number reassigned to new person after 6+ months
**Solution**: Auto-expire duplicate checks after 180 days

### Case 5: Data Entry Errors
**Scenario**: Agent made typo in original submission
**Solution**: Allow admin to merge/correct duplicate entries

## Implementation Priority

1. ✅ Database schema updates (unique constraints)
2. ✅ Exact duplicate detection
3. ✅ Cooldown period enforcement
4. ✅ Pre-submission duplicate check API
5. ✅ Frontend warning modals
6. ⏳ Fuzzy matching (phone & name)
7. ⏳ Agent violation tracking
8. ⏳ Admin review dashboard
9. ⏳ Automated penalties
10. ⏳ Monitoring & alerts

## Testing Scenarios

### Test 1: Exact Duplicate
- Submit lead with phone 082-123-4567
- Try to submit again immediately
- Expected: Rejected with error message

### Test 2: Similar Phone
- Submit lead with phone 082-123-4567
- Try to submit with phone 082-123-4568
- Expected: Warning shown, requires confirmation

### Test 3: Cooldown Period
- Submit lead on Day 1
- Try to submit same phone on Day 30
- Expected: Rejected (within 90-day cooldown)
- Try again on Day 91
- Expected: Allowed

### Test 4: Cross-Dealership
- Submit lead to Dealership A
- Try to submit same phone to Dealership B
- Expected: Rejected (within cooldown period)

### Test 5: Rejected Lead Resubmission
- Submit lead, gets REJECTED
- Try to resubmit after 31 days
- Expected: Allowed (shorter cooldown for rejected leads)
