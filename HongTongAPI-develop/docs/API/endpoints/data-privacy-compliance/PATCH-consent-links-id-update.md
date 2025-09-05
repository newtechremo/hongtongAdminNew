# Update Consent Link - Privacy Record Management API

## Overview
**Endpoint:** `PATCH /v1/consent-links/{id}`
**Controller:** ConsentLinksController.update
**Purpose:** Update consent link information for privacy compliance management, consent state tracking, and worker registration progress monitoring

## Business Context
This API enables privacy officers and administrators to update consent records for construction workforce management:
- **GDPR Article 7** - Managing consent withdrawal and updates
- **Korean PIPA** - Consent modification and state management
- **Worker registration flow** - Progress tracking through consent stages
- **Compliance maintenance** - Ensuring accurate consent records for 625,000+ workers
- **Audit trail maintenance** - Recording consent state changes for regulatory compliance

## Authentication & Authorization
- **Recommended Authentication:** 
  - `JWTBackOfficeAdminGuard` - For administrative updates
  - `JWTUserGuard` - For workers updating their own consent status
  - `JWTTemporaryAuthGuard` - For system-automated consent state updates
- **Role-based Access:**
  - **Privacy Officers:** Full update access for compliance management
  - **HR Administrators:** Update access for workers under jurisdiction
  - **System Processes:** Automated state updates during registration flow
  - **Workers:** Limited self-update for consent withdrawal/modification
- **Audit Requirements:** All updates must be logged per GDPR Article 30

## Request Specification

### HTTP Method
```http
PATCH /v1/consent-links/{id}
```

### Path Parameters
- `id` (required): Unique identifier for the consent link
  - Type: Integer (auto-increment primary key)
  - Format: Numeric ID
  - Example: `12345`

### Request Headers
```http
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

### Request Body Schema
The update DTO extends CreateConsentLinkDto with partial properties, allowing selective updates:

```typescript
interface UpdateConsentLinkRequest {
  createUserWithShortURLList?: Array<CreateUserWithShortURL>;
  state?: ConsentLinkStateEnum;
  stateIndex?: ConsentLinkStateEnumIndex;
  
  // Additional fields for privacy management
  targetUserState?: USER_STATE;
  targetUserStateIndex?: USER_STATE_NUMBER;
  
  // Audit information
  updatedBy?: string;
  updateReason?: string;
  consentWithdrawalDate?: Date;
  dataProcessingChanges?: Array<string>;
}
```

### Common Update Scenarios

#### 1. Consent State Update (System Process)
```json
{
  "state": "ARRIVED",
  "stateIndex": 1,
  "targetUserState": "TERMS_OF_SERVICE_AGREEMENT",
  "targetUserStateIndex": 4,
  "updatedBy": "system",
  "updateReason": "Worker clicked consent link and accessed registration"
}
```

#### 2. Consent Withdrawal (Privacy Right)
```json
{
  "state": "EXPIRED",
  "stateIndex": 3,
  "updatedBy": "worker-self-service",
  "updateReason": "Worker withdrew consent per GDPR Article 7(3)",
  "consentWithdrawalDate": "2024-01-20T10:30:00.000Z",
  "dataProcessingChanges": [
    "Stopped marketing communications",
    "Removed from non-essential processing",
    "Maintained employment-necessary data only"
  ]
}
```

#### 3. Contact Information Update (Rectification)
```json
{
  "createUserWithShortURLList": [{
    "phone": "+821098765432",
    "locale": "ko-KR",
    "name": "김철수",
    "updatedBy": "hr-administrator",
    "updateReason": "Worker requested phone number correction per GDPR Article 16"
  }]
}
```

#### 4. Registration Progress Update
```json
{
  "targetUserState": "SIGNATURE_INITIALIZED_AND_COMPLETED",
  "targetUserStateIndex": 8,
  "state": "ARRIVED",
  "updatedBy": "registration-system",
  "updateReason": "Worker completed full registration process"
}
```

## Response Specification

### Success Response (200 OK)

**Current Implementation Note:** The service currently returns a placeholder string. Below is the expected production response format:

```json
{
  "data": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "+821098765432",
    "locale": "ko-KR",
    "transactionUUID": "456e7890-e89b-12d3-a456-426614174001",
    "state": "ARRIVED",
    "stateIndex": 1,
    "targetUserState": "TERMS_OF_SERVICE_AGREEMENT",
    "targetUserStateIndex": 4,
    "name": "김철수",
    "birthDay": "1990-05-15T00:00:00.000Z",
    "gender": "MALE",
    "nationality": "한국",
    "role": "COMMON_MEMBER",
    "affiliatedCompanyType": "CONTRACTOR",
    "affiliatedCompany": "건설회사A",
    "tongPlaceUUID": "789e0123-e89b-12d3-a456-426614174002",
    "contractorUUID": "abc4567-e89b-12d3-a456-426614174003",
    "teamUUID": "def7890-e89b-12d3-a456-426614174004",
    "jobTitleUUID": "ghi0123-e89b-12d3-a456-426614174005",
    "targetUserUUID": "jkl4567-e89b-12d3-a456-426614174006",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-20T10:30:00.000Z",
    "deletedAt": null,
    
    // Update audit information
    "updateHistory": {
      "lastUpdatedBy": "hr-administrator",
      "updateReason": "Worker requested phone number correction per GDPR Article 16",
      "changedFields": ["phone"],
      "previousValues": {
        "phone": "+821012345678"
      },
      "changeTimestamp": "2024-01-20T10:30:00.000Z"
    }
  },
  "message": "Consent link updated successfully",
  "statusCode": 200,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

### Current Implementation Response
```json
"This action updates a #12345 consentLink"
```

## Error Responses

### 404 Not Found
```json
{
  "message": "Consent link with ID 12345 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

### 400 Bad Request - Validation Error
```json
{
  "message": "Bad Request invalid parameter",
  "errors": [
    {
      "property": "state",
      "value": "INVALID_STATE",
      "constraints": {
        "isEnum": "State must be one of: SENDING, ARRIVED, SENDING_FAILURE, EXPIRED"
      }
    }
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 403 Forbidden - Privacy Violation
```json
{
  "message": "Cannot update consent record. Worker has withdrawn consent for data processing modifications.",
  "error": "Forbidden",
  "statusCode": 403,
  "details": {
    "consentStatus": "WITHDRAWN",
    "withdrawalDate": "2024-01-18T14:00:00.000Z",
    "allowedOperations": ["VIEW", "DELETE"]
  }
}
```

### 409 Conflict - State Transition Error
```json
{
  "message": "Invalid state transition from EXPIRED to SENDING. Expired consent links cannot be reactivated.",
  "error": "Conflict",
  "statusCode": 409,
  "details": {
    "currentState": "EXPIRED",
    "requestedState": "SENDING",
    "allowedTransitions": ["EXPIRED -> (none)"]
  }
}
```

## Business Logic & Use Cases

### Consent State Management
- **Registration Progress:** Track worker advancement through consent and registration stages
- **Consent Withdrawal:** Handle GDPR Article 7(3) withdrawal requests
- **Link Expiration:** Manage expired consent links and reactivation requirements
- **Failure Handling:** Update states when consent delivery fails

### Data Subject Rights Implementation

#### GDPR Article 16 - Right to Rectification
Workers can request corrections to their personal data:
```json
{
  "createUserWithShortURLList": [{
    "name": "김철수 (수정됨)",
    "phone": "+821098765432",
    "nationality": "대한민국"
  }],
  "updatedBy": "data-subject-request",
  "updateReason": "Data rectification request per GDPR Article 16"
}
```

#### GDPR Article 7(3) - Consent Withdrawal  
Workers can withdraw consent for non-essential processing:
```json
{
  "state": "EXPIRED",
  "consentWithdrawalDate": "2024-01-20T10:30:00.000Z",
  "dataProcessingChanges": [
    "Stopped non-essential data processing",
    "Removed from marketing lists",
    "Maintained only employment-necessary data"
  ]
}
```

### Administrative Operations
- **Bulk State Updates:** System processes updating multiple consent records
- **Compliance Corrections:** Privacy officers correcting consent records for audit compliance
- **Registration Support:** Help desk updating records to resolve worker registration issues
- **Site Management:** Construction site managers updating consent for site-specific requirements

## GDPR Compliance Features

### Consent Management (Article 7)
- **Consent Recording:** Document when and how consent was obtained
- **Consent Withdrawal:** Support for easy consent withdrawal mechanisms
- **Consent Granularity:** Allow updates to specific consent categories
- **Proof of Consent:** Maintain evidence of valid consent

### Processing Activity Updates (Article 30)
All updates must be logged with:
- **Who made the update:** User identification and role
- **What was changed:** Specific fields and values modified
- **Why the change:** Business reason and legal basis
- **When the change occurred:** Precise timestamp with timezone

### Data Subject Rights Support
- **Article 16 (Rectification):** Enable correction of inaccurate personal data
- **Article 17 (Erasure):** Support for consent record deletion
- **Article 18 (Restriction):** Allow restriction of processing through state updates
- **Article 21 (Objection):** Handle objections to specific processing activities

## State Transition Rules

### Valid State Transitions
```typescript
enum ConsentLinkStateTransitions {
  SENDING: ['ARRIVED', 'SENDING_FAILURE', 'EXPIRED'],
  ARRIVED: ['EXPIRED'], // Worker can still withdraw consent
  SENDING_FAILURE: ['SENDING', 'EXPIRED'], // Can retry or expire
  EXPIRED: [] // Terminal state - no transitions allowed
}
```

### Business Rules
1. **SENDING → ARRIVED:** Worker clicked consent link
2. **SENDING → SENDING_FAILURE:** SMS/Email delivery failed
3. **SENDING → EXPIRED:** Consent window timeout
4. **ARRIVED → EXPIRED:** Worker withdrew consent
5. **SENDING_FAILURE → SENDING:** Retry consent delivery
6. **SENDING_FAILURE → EXPIRED:** Give up after retry limit
7. **EXPIRED → (none):** Terminal state, requires new consent collection

## Implementation Recommendations

### Production Enhancement Required
```typescript
interface ConsentLinkUpdateService {
  async update(
    id: number,
    updateData: UpdateConsentLinkDto,
    currentUser: JwtPayload
  ): Promise<ConsentLinkResponse> {
    
    // Validate consent link exists
    const existingConsentLink = await this.findExisting(id);
    
    // Validate state transitions
    this.validateStateTransition(existingConsentLink.state, updateData.state);
    
    // Check permissions for update
    await this.validateUpdatePermissions(existingConsentLink, currentUser);
    
    // Apply updates with audit trail
    const updatedConsentLink = await this.applyUpdates(
      existingConsentLink,
      updateData,
      currentUser
    );
    
    // Log for compliance
    await this.logUpdate(id, updateData, currentUser);
    
    return updatedConsentLink;
  }
  
  private validateStateTransition(currentState: string, newState?: string): void {
    if (!newState) return;
    
    const validTransitions = ConsentLinkStateTransitions[currentState];
    if (!validTransitions.includes(newState)) {
      throw new ConflictException(
        `Invalid state transition from ${currentState} to ${newState}`
      );
    }
  }
}
```

### Audit Trail Implementation
```typescript
interface ConsentLinkAuditLog {
  consentLinkId: number;
  userId: string;
  action: 'UPDATE' | 'STATE_CHANGE' | 'WITHDRAWAL' | 'RECTIFICATION';
  previousValues: Record<string, any>;
  newValues: Record<string, any>;
  reason: string;
  legalBasis: string;
  timestamp: Date;
  userAgent?: string;
  ipAddress?: string;
}
```

## Related Endpoints
- `GET /v1/consent-links/{id}` - Retrieve consent link details
- `GET /v1/consent-links` - List all consent links
- `POST /v1/consent-links` - Create new consent links
- `DELETE /v1/consent-links/{id}` - Remove consent link (Right to Erasure)

## Code Examples

### Administrative State Update
```typescript
import { ConsentLinksService } from './consent-links.service';
import { ConsentLinkStateEnum } from './enum/consent-link.enum';

const updateConsentState = async (
  consentLinkId: number,
  newState: ConsentLinkStateEnum,
  adminUser: AdminUser,
  reason: string
) => {
  try {
    const updateData = {
      state: newState,
      stateIndex: ConsentLinkStateEnum[newState],
      updatedBy: adminUser.uuid,
      updateReason: reason
    };

    const updatedConsent = await consentLinksService.update(
      consentLinkId,
      updateData,
      adminUser
    );

    console.log(`Consent link ${consentLinkId} updated to ${newState}`);
    console.log(`Reason: ${reason}`);
    
    return updatedConsent;
  } catch (error) {
    console.error('Failed to update consent link:', error);
    throw error;
  }
};
```

### Worker Consent Withdrawal
```typescript
const withdrawConsent = async (
  consentLinkId: number,
  workerUser: WorkerUser,
  withdrawalReason: string
) => {
  try {
    const updateData = {
      state: ConsentLinkStateEnum.EXPIRED,
      stateIndex: ConsentLinkStateEnum.EXPIRED,
      updatedBy: workerUser.uuid,
      updateReason: `Consent withdrawal: ${withdrawalReason}`,
      consentWithdrawalDate: new Date(),
      dataProcessingChanges: [
        'Stopped non-essential data processing',
        'Removed from marketing communications',
        'Maintained employment-necessary data only'
      ]
    };

    const result = await consentLinksService.update(
      consentLinkId,
      updateData,
      workerUser
    );

    // Trigger downstream consent withdrawal processes
    await this.processConsentWithdrawal(workerUser.uuid);
    
    return result;
  } catch (error) {
    console.error('Failed to withdraw consent:', error);
    throw error;
  }
};
```

### Data Rectification Request
```typescript
const correctWorkerData = async (
  consentLinkId: number,
  corrections: Partial<CreateUserWithShortURL>,
  hrUser: HRUser
) => {
  try {
    const updateData = {
      createUserWithShortURLList: [corrections],
      updatedBy: hrUser.uuid,
      updateReason: 'Data rectification per GDPR Article 16'
    };

    const correctedRecord = await consentLinksService.update(
      consentLinkId,
      updateData,
      hrUser
    );

    console.log('Worker data corrected successfully');
    return correctedRecord;
  } catch (error) {
    console.error('Failed to correct worker data:', error);
    throw error;
  }
};
```

### cURL Examples
```bash
# Update consent state
curl -X PATCH 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "state": "ARRIVED",
    "stateIndex": 1,
    "updatedBy": "system",
    "updateReason": "Worker accessed consent link"
  }'

# Worker consent withdrawal
curl -X PATCH 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "state": "EXPIRED",
    "stateIndex": 3,
    "consentWithdrawalDate": "2024-01-20T10:30:00.000Z",
    "updateReason": "Worker withdrew consent per GDPR Article 7(3)",
    "dataProcessingChanges": ["Stopped marketing", "Removed non-essential processing"]
  }'

# Data rectification
curl -X PATCH 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "createUserWithShortURLList": [{
      "phone": "+821098765432",
      "name": "김철수 (수정됨)"
    }],
    "updateReason": "Worker requested phone number correction"
  }'
```

## Compliance Use Cases

### Privacy Rights Management
- **Right to Rectification (Article 16):** Enable workers to correct their personal data
- **Right to Erasure (Article 17):** Support consent withdrawal and data deletion
- **Right to Restriction (Article 18):** Allow temporary processing suspension
- **Right to Object (Article 21):** Handle objections to specific processing

### Construction Industry Compliance
- **Site Access Updates:** Modify consent for biometric access systems
- **Safety Requirement Changes:** Update consent for safety monitoring systems
- **Subcontractor Transitions:** Manage consent when workers change contractors
- **International Project Compliance:** Update consent for cross-border data transfers

### Regulatory Audit Support
- **Change Documentation:** Provide complete audit trail of consent modifications
- **Compliance Evidence:** Demonstrate proper consent management practices
- **Rights Exercise Documentation:** Show how data subject rights are implemented
- **Processing Activity Updates:** Maintain accurate processing records per Article 30

This endpoint enables comprehensive consent lifecycle management, ensuring that construction workforce privacy records remain accurate, compliant, and properly maintained throughout the worker's relationship with the platform.