# Create Consent Link - Data Privacy Compliance API

## Overview
**Endpoint:** `POST /v1/consent-links`
**Controller:** ConsentLinksController.create
**Purpose:** Create new consent links for data privacy compliance, enabling secure worker registration with GDPR/PIPA compliance

## Business Context
This API is critical for construction workforce data privacy compliance, supporting:
- **GDPR Article 7** compliance for explicit consent management
- **Korean PIPA** (Personal Information Protection Act) compliance
- **Construction industry regulations** for international worker data processing
- **Worker consent tracking** for 625,000+ construction workers across multiple jurisdictions

## Authentication & Authorization
- **Authentication:** Currently not specified - requires review for appropriate guard implementation
- **Recommended Guards:** Should implement `JWTBackOfficeAdminGuard` for admin-level consent management
- **Role Requirements:** Privacy officers, site administrators, HR managers
- **Compliance Notes:** Access should be logged for audit trails per GDPR Article 30

## Request Specification

### HTTP Method
```http
POST /v1/consent-links
```

### Request Headers
```http
Content-Type: application/json
Authorization: Bearer <jwt_token> // Required for compliance audit
```

### Request Body Schema
```typescript
interface CreateConsentLinkRequest {
  createUserWithShortURLList: Array<CreateUserWithShortURL>;
  state: ConsentLinkStateEnum;
  stateIndex: ConsentLinkStateEnumIndex;
}

interface CreateUserWithShortURL {
  // Organizational Structure
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  affiliatedCompany: string;
  contractorUUID?: string;
  partnerCompanyUUID?: string;
  teamUUID: string;
  jobTitleUUID: string;
  tongPlaceUUID: string;
  
  // Privacy Officer & Consent Management
  providerUUID: string; // Admin requesting consent collection
  
  // Personal Data (Subject to Privacy Laws)
  name: string;
  birthDay: Date;
  phone: string;
  locale: ValidatorJS.MobilePhoneLocale;
  gender: GENDER_ENUM;
  nationality: string;
  
  // System Configuration
  attendanceApproved: boolean;
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;
  password?: string; // Auto-generated for security
  osType?: string;
  temporaryAccessToken?: string;
}
```

### Consent Link States
```typescript
enum ConsentLinkStateEnum {
  SENDING = 'SENDING',           // Consent request sent
  ARRIVED = 'ARRIVED',           // Worker clicked consent link
  SENDING_FAILURE = 'SENDING_FAILURE', // Failed to send
  EXPIRED = 'EXPIRED'            // Consent window expired
}

enum ConsentLinkStateEnumIndex {
  SENDING = 0,
  ARRIVED = 1, 
  SENDING_FAILURE = 2,
  EXPIRED = 3
}
```

### Field Validation Rules
- `createUserWithShortURLList`: Array with minimum 1 item
- `name`: Required string (personal data - requires consent)
- `birthDay`: Required ISO date string (personal data - requires consent)
- `phone`: Required mobile number (personal data - requires consent)
- `locale`: Must be valid mobile phone locale code
- `gender`: Required enum value (protected characteristic under GDPR)
- `nationality`: Required string (protected characteristic)
- `tongPlaceUUID`: Required UUID4 format
- `teamUUID`, `jobTitleUUID`: Required UUID4 format
- `affiliatedCompanyType`: Required enum value

## Response Specification

### Success Response (201 Created)
```json
{
  "data": [
    {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "phone": "+821012345678",
      "locale": "ko-KR",
      "transactionUUID": "456e7890-e89b-12d3-a456-426614174001",
      "state": "SENDING",
      "stateIndex": 0,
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
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z"
    }
  ],
  "message": "Consent links created successfully",
  "statusCode": 201,
  "timestamp": "2024-01-15T09:00:00.000Z"
}
```

## Error Responses

### 400 Bad Request - Validation Error
```json
{
  "message": "Bad Request invalid parameter",
  "errors": [
    {
      "property": "phone",
      "value": "invalid-phone",
      "constraints": {
        "isLocaleMobile": "Phone number must be valid for the specified locale"
      }
    }
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 401 Unauthorized - Authentication Required
```json
{
  "message": "Authentication required for consent management",
  "error": "Unauthorized",
  "statusCode": 401
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "message": "Insufficient privileges for consent link creation",
  "error": "Forbidden", 
  "statusCode": 403
}
```

## Business Logic & Implementation

### Transaction Processing
- All consent links in a single request share a `transactionUUID`
- Enables batch tracking for compliance reporting
- Database transaction ensures consistency across multiple worker records

### Personal Data Processing
The API processes sensitive personal data requiring explicit consent:
- **Identity Data:** name, birthDay, nationality
- **Contact Data:** phone, locale
- **Protected Characteristics:** gender (GDPR special category)
- **Employment Data:** role, affiliatedCompany, jobTitle

### Audit Trail Requirements
Per GDPR Article 30, all processing activities must be logged:
- Who requested consent collection (providerUUID)
- When the request was made (createdAt timestamp)
- What data was processed (full record stored)
- Legal basis for processing (legitimate interest for employment)

## Data Retention & Privacy Compliance

### GDPR Compliance (EU Workers)
- **Lawful Basis:** Article 6(1)(b) - Contract performance
- **Special Categories:** Article 9(2)(b) - Employment law obligations
- **Consent Recording:** Article 7 requirements for proof of consent
- **Right to Erasure:** Article 17 - Must support data deletion

### Korean PIPA Compliance (Korean Workers)
- **Collection Notice:** Must inform of processing purpose
- **Consent Requirements:** Explicit consent for sensitive data
- **Cross-border Transfer:** Special consent for international transfers
- **Retention Limits:** Delete when purpose fulfilled

### Data Subject Rights
Workers have rights to:
- Access their consent records (Article 15)
- Rectify incorrect data (Article 16) 
- Erase data when no longer needed (Article 17)
- Port data to other controllers (Article 20)
- Object to processing (Article 21)

## Integration Patterns

### Typical Workflow
1. **Admin Initiates:** HR/Privacy officer creates consent links for new workers
2. **Notification Sent:** SMS/Email sent to worker with consent link
3. **Worker Response:** Worker clicks link and provides consent
4. **State Update:** System updates consent state to 'ARRIVED'
5. **Registration Flow:** Worker completes account setup with privacy controls

### Related Endpoints
- `PATCH /v1/consent-links/{id}` - Update consent status
- `GET /v1/consent-links` - Administrative consent management
- `DELETE /v1/consent-links/{id}` - Remove consent record (Right to Erasure)

## Code Example

### TypeScript/JavaScript
```typescript
import { ConsentLinksService } from './consent-links.service';
import { CreateConsentLinkDto } from './dto/create-consent-link.dto';

// Create consent links for new construction workers
const createWorkerConsent = async (workerData: WorkerRegistrationRequest[]) => {
  const consentRequest: CreateConsentLinkDto = {
    createUserWithShortURLList: workerData.map(worker => ({
      // Personal data requiring consent
      name: worker.name,
      birthDay: worker.birthDate,
      phone: worker.phoneNumber,
      locale: worker.countryCode,
      gender: worker.gender,
      nationality: worker.nationality,
      
      // Organizational context
      tongPlaceUUID: worker.constructionSiteId,
      contractorUUID: worker.contractorId,
      teamUUID: worker.teamId,
      jobTitleUUID: worker.jobTitleId,
      affiliatedCompanyType: worker.companyType,
      affiliatedCompany: worker.companyName,
      
      // Admin context for audit
      providerUUID: worker.hrManagerId,
      role: 'COMMON_MEMBER',
      attendanceApproved: false
    })),
    state: ConsentLinkStateEnum.SENDING,
    stateIndex: ConsentLinkStateEnumIndex.SENDING
  };

  try {
    const consentLinks = await consentLinksService.create(consentRequest);
    console.log(`Created ${consentLinks.length} consent links for GDPR compliance`);
    return consentLinks;
  } catch (error) {
    console.error('Failed to create consent links:', error);
    throw error;
  }
};
```

### cURL Example
```bash
curl -X POST 'https://api.tongpeople.com/v1/consent-links' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -d '{
    "createUserWithShortURLList": [{
      "name": "김철수",
      "birthDay": "1990-05-15T00:00:00.000Z",
      "phone": "+821012345678",
      "locale": "ko-KR",
      "gender": "MALE",
      "nationality": "한국",
      "tongPlaceUUID": "789e0123-e89b-12d3-a456-426614174002",
      "contractorUUID": "abc4567-e89b-12d3-a456-426614174003",
      "teamUUID": "def7890-e89b-12d3-a456-426614174004",
      "jobTitleUUID": "ghi0123-e89b-12d3-a456-426614174005",
      "providerUUID": "admin-456-789-012-345",
      "affiliatedCompanyType": "CONTRACTOR",
      "affiliatedCompany": "건설회사A",
      "role": "COMMON_MEMBER",
      "attendanceApproved": false
    }],
    "state": "SENDING",
    "stateIndex": 0
  }'
```

## Security Considerations

### Data Protection
- **Encryption:** Personal data encrypted at rest and in transit
- **Access Logging:** All consent operations logged for audit
- **Retention:** Automatic deletion based on retention policies
- **Consent Proof:** Cryptographic proof of consent collection

### Privacy by Design
- **Minimal Data:** Only collect data necessary for employment
- **Purpose Limitation:** Data used only for stated purposes
- **Storage Limitation:** Automatic deletion when no longer needed
- **Consent Granularity:** Separate consent for different processing purposes

## Compliance Notes

### International Construction Projects
For construction projects spanning multiple jurisdictions:
- **EU Projects:** Full GDPR compliance required
- **Korean Projects:** PIPA compliance with local data residency
- **Cross-border Workers:** Additional consent for international transfers
- **Subcontractor Compliance:** Ensure all partners meet privacy standards

### Construction Industry Specific
- **Safety Data:** Special handling for safety-critical information
- **Site Access:** Consent for biometric access systems
- **Emergency Contacts:** Processing for health and safety purposes
- **Skills Verification:** Consent for credential verification systems

This API forms the foundation of the platform's privacy compliance framework, ensuring that all 625,000+ construction workers have proper consent mechanisms in place for their personal data processing across international construction projects.