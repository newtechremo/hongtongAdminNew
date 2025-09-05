# Retrieve Specific Consent Link - Privacy Record Access API

## Overview
**Endpoint:** `GET /v1/consent-links/{id}`
**Controller:** ConsentLinksController.findOne
**Purpose:** Retrieve a specific consent link record for detailed privacy management, data subject access requests, and compliance investigations

## Business Context
This API supports detailed privacy record access for construction workforce consent management:
- **GDPR Article 15** - Data subject access requests (worker can access their consent records)
- **Korean PIPA** - Individual data access and verification rights
- **Privacy investigations** - Detailed consent record review for compliance issues
- **Worker support** - Help desk access to consent status for troubleshooting
- **Audit trail verification** - Detailed examination of specific consent transactions

## Authentication & Authorization
- **Recommended Authentication:** Multiple guard options based on use case:
  - `JWTBackOfficeAdminGuard` - For administrative access
  - `JWTUserGuard` - For workers accessing their own records
  - `JWTTemporaryAuthGuard` - For consent link validation during registration
- **Role-based Access:**
  - **Privacy Officers:** Full access to all consent records
  - **HR Administrators:** Access to workers under their jurisdiction
  - **Workers:** Access to their own consent records only
  - **Site Managers:** Access to workers on their construction sites
- **Data Subject Rights:** Workers must be able to access their own consent records

## Request Specification

### HTTP Method
```http
GET /v1/consent-links/{id}
```

### Path Parameters
- `id` (required): Unique identifier for the consent link
  - Type: Integer (auto-increment primary key)
  - Format: Numeric ID
  - Example: `12345`

### Request Headers
```http
Authorization: Bearer <jwt_token>
Accept: application/json
```

### Query Parameters (Recommended Enhancement)
```http
GET /v1/consent-links/{id}?include=relations&fields=basic
```

**Recommended Parameters:**
- `include`: Specify related data to include (`relations`, `user`, `tongPlace`, `contractor`)
- `fields`: Specify field set (`basic`, `full`, `privacy-safe`)
- `audit`: Include audit trail information (`true`/`false`)

## Response Specification

### Success Response (200 OK)

**Current Implementation Note:** The service currently returns a placeholder string. Below is the expected production response format:

```json
{
  "data": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "+821012345678",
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
    "partnerCompanyUUID": null,
    "teamUUID": "def7890-e89b-12d3-a456-426614174004",
    "jobTitleUUID": "ghi0123-e89b-12d3-a456-426614174005",
    "targetUserUUID": "jkl4567-e89b-12d3-a456-426614174006",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T15:30:00.000Z",
    "deletedAt": null,
    
    // Relationship data (when include=relations)
    "targetUser": {
      "uuid": "jkl4567-e89b-12d3-a456-426614174006",
      "phone": "+821012345678",
      "name": "김철수",
      "userState": "TERMS_OF_SERVICE_AGREEMENT",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "lastLoginAt": "2024-01-15T15:30:00.000Z",
      "isActive": true
    },
    "tongPlace": {
      "uuid": "789e0123-e89b-12d3-a456-426614174002",
      "name": "서울 건설 현장 A",
      "address": "서울시 강남구 테헤란로 123",
      "businessRegistrationNumber": "123-45-67890",
      "constructionType": "빌딩 건설",
      "status": "ACTIVE"
    },
    "contractor": {
      "uuid": "abc4567-e89b-12d3-a456-426614174003",
      "companyName": "건설회사A",
      "businessRegistrationNumber": "123-45-67890",
      "representativeName": "김대표",
      "contactNumber": "+821087654321"
    },
    "team": {
      "uuid": "def7890-e89b-12d3-a456-426614174004",
      "teamName": "토목팀",
      "description": "현장 토목 작업 전담팀",
      "memberCount": 15
    },
    "jobTitle": {
      "uuid": "ghi0123-e89b-12d3-a456-426614174005",
      "jobTitleName": "현장관리자",
      "category": "관리직",
      "requiredCertifications": ["건설안전기사"]
    },
    
    // Audit trail information
    "auditTrail": {
      "consentCollected": "2024-01-15T09:00:00.000Z",
      "consentDelivered": "2024-01-15T09:05:00.000Z",
      "consentAccessed": "2024-01-15T09:15:00.000Z",
      "consentAccepted": "2024-01-15T15:30:00.000Z",
      "lastModified": "2024-01-15T15:30:00.000Z",
      "modificationHistory": [
        {
          "timestamp": "2024-01-15T15:30:00.000Z",
          "action": "STATE_UPDATED",
          "previousState": "SENDING",
          "newState": "ARRIVED",
          "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
        }
      ]
    }
  },
  "message": "Consent link retrieved successfully",
  "statusCode": 200,
  "timestamp": "2024-01-15T16:00:00.000Z"
}
```

### Current Implementation Response
```json
"This action returns a #12345 consentLink"
```

### Privacy-Safe Response (for workers accessing own data)
```json
{
  "data": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "state": "ARRIVED",
    "stateDescription": "동의 링크가 전송되어 확인되었습니다",
    "name": "김철수",
    "phone": "+82**********78",
    "consentDate": "2024-01-15T15:30:00.000Z",
    "tongPlace": {
      "name": "서울 건설 현장 A",
      "address": "서울시 강남구 테헤란로 123"
    },
    "jobTitle": "현장관리자",
    "team": "토목팀",
    "dataProcessingPurposes": [
      "고용 관계 관리",
      "현장 출입 관리", 
      "안전 교육 기록",
      "급여 지급"
    ],
    "retentionPeriod": "고용 종료 후 7년",
    "dataSubjectRights": [
      "접근권 (Article 15)",
      "정정권 (Article 16)",
      "삭제권 (Article 17)",
      "이동권 (Article 20)"
    ]
  }
}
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

### 401 Unauthorized
```json
{
  "message": "Authentication required for consent record access",
  "error": "Unauthorized", 
  "statusCode": 401
}
```

### 403 Forbidden
```json
{
  "message": "Access denied. You can only view your own consent records or you lack administrative privileges.",
  "error": "Forbidden",
  "statusCode": 403
}
```

### 400 Bad Request
```json
{
  "message": "Invalid consent link ID format",
  "error": "Bad Request",
  "statusCode": 400
}
```

## Business Logic & Use Cases

### Data Subject Access Requests (GDPR Article 15)
Workers have the right to access their personal data, including:
- **Consent status and history**
- **Data processing purposes**
- **Recipients of their data**
- **Retention periods**
- **Rights available to them**

### Privacy Officer Investigations
- **Compliance audits:** Detailed examination of consent collection process
- **Data breach response:** Identify affected individuals and consent status
- **Worker complaints:** Investigate consent-related issues
- **Regulatory inquiries:** Provide detailed records to data protection authorities

### Administrative Management
- **Worker support:** Help desk access to troubleshoot registration issues
- **Site management:** Review consent status for specific construction sites
- **Contractor oversight:** Monitor consent collection by contracting companies
- **Progress tracking:** Detailed status of individual worker onboarding

## GDPR Compliance Features

### Article 15 - Right of Access
```json
{
  "dataSubject": "김철수",
  "requestDate": "2024-01-15T16:00:00.000Z",
  "dataProvided": {
    "personalData": {
      "identity": ["name", "birthDay", "nationality"],
      "contact": ["phone", "locale"],
      "employment": ["jobTitle", "team", "company"],
      "consent": ["state", "timestamps", "purposes"]
    },
    "processingPurposes": [
      "Employment relationship management",
      "Construction site access control",
      "Safety training records",
      "Payroll processing"
    ],
    "recipients": [
      "HR Department",
      "Site Safety Officers", 
      "Payroll Administrators",
      "Construction Site Managers"
    ],
    "retentionPeriod": "7 years after employment termination",
    "rights": [
      "Right to rectification (Article 16)",
      "Right to erasure (Article 17)",
      "Right to data portability (Article 20)",
      "Right to object (Article 21)"
    ]
  }
}
```

### Audit Trail Requirements
All access to individual consent records must be logged:
- **Who accessed:** User ID and role
- **When accessed:** Timestamp with timezone
- **What was accessed:** Full record or partial view
- **Legal basis:** Legitimate interest, data subject request, etc.
- **Result:** Success, partial access, or denied

## Security & Privacy Considerations

### Access Control Implementation
```typescript
async findOne(id: number, currentUser: JwtPayload): Promise<ConsentLinkResponse> {
  const consentLink = await this.consentLinksRepository.findOne({
    where: { id },
    relations: ['targetUser', 'tongPlace', 'contractor', 'team', 'jobTitle']
  });

  if (!consentLink) {
    throw new NotFoundException(`Consent link with ID ${id} not found`);
  }

  // Privacy-based access control
  if (currentUser.role === 'COMMON_MEMBER') {
    // Workers can only access their own records
    if (consentLink.targetUserUUID !== currentUser.uuid) {
      throw new ForbiddenException('You can only access your own consent records');
    }
    // Return privacy-safe view for workers
    return this.getPrivacySafeView(consentLink);
  }

  // Administrative access with full details
  if (this.hasAdminRole(currentUser)) {
    return this.getFullView(consentLink);
  }

  throw new ForbiddenException('Insufficient privileges for consent record access');
}
```

### Data Minimization
- **Role-based fields:** Return only necessary data based on user role
- **Personal data masking:** Mask sensitive data for non-privileged users
- **Temporal access:** Restrict access to historical records based on retention policies
- **Purpose limitation:** Ensure access aligns with stated processing purposes

## Implementation Recommendations

### Production Enhancement Required
```typescript
interface ConsentLinkDetailService {
  async findOne(
    id: number, 
    currentUser: JwtPayload,
    options: ConsentLinkFindOptions = {}
  ): Promise<ConsentLinkResponse> {
    
    // Access control validation
    await this.validateAccess(id, currentUser);
    
    // Audit logging
    await this.logAccess(id, currentUser, 'READ');
    
    // Retrieve with appropriate relations
    const consentLink = await this.repository.findOneWithRelations(id, options.include);
    
    if (!consentLink) {
      throw new NotFoundException(`Consent link not found`);
    }
    
    // Apply privacy filters based on user role
    return this.applyPrivacyFilters(consentLink, currentUser);
  }
  
  private async validateAccess(id: number, user: JwtPayload): Promise<void> {
    // Implementation of role-based access control
  }
  
  private async logAccess(id: number, user: JwtPayload, action: string): Promise<void> {
    // Implementation of audit logging
  }
}
```

### Field-Level Security
```typescript
interface ConsentLinkViewFilters {
  adminView: ConsentLinkResponse;
  workerView: PrivacySafeConsentLink;
  auditView: AuditTrailConsentLink;
}
```

## Related Endpoints
- `GET /v1/consent-links` - List all consent links (administrative)
- `PATCH /v1/consent-links/{id}` - Update consent link status
- `DELETE /v1/consent-links/{id}` - Remove consent link (Right to Erasure)
- `POST /v1/consent-links` - Create new consent links

## Code Examples

### Administrative Access
```typescript
import { ConsentLinksService } from './consent-links.service';

const getConsentLinkDetail = async (consentLinkId: number, adminUser: AdminUser) => {
  try {
    const consentLink = await consentLinksService.findOne(consentLinkId, adminUser);
    
    console.log('Consent Link Details:');
    console.log(`- Worker: ${consentLink.data.name}`);
    console.log(`- Status: ${consentLink.data.state}`);
    console.log(`- Site: ${consentLink.data.tongPlace.name}`);
    console.log(`- Created: ${consentLink.data.createdAt}`);
    console.log(`- Last Updated: ${consentLink.data.updatedAt}`);
    
    return consentLink;
  } catch (error) {
    console.error('Failed to retrieve consent link:', error);
    throw error;
  }
};
```

### Worker Self-Access (Data Subject Request)
```typescript
const getMyConsentRecord = async (consentLinkId: number, workerUser: WorkerUser) => {
  try {
    const myConsentLink = await consentLinksService.findOne(consentLinkId, workerUser);
    
    console.log('Your Consent Information:');
    console.log(`- Consent Status: ${myConsentLink.data.stateDescription}`);
    console.log(`- Date Provided: ${myConsentLink.data.consentDate}`);
    console.log(`- Construction Site: ${myConsentLink.data.tongPlace.name}`);
    console.log(`- Your Rights: ${myConsentLink.data.dataSubjectRights.join(', ')}`);
    
    return myConsentLink;
  } catch (error) {
    console.error('Failed to access your consent record:', error);
    throw error;
  }
};
```

### cURL Examples
```bash
# Administrative access
curl -X GET 'https://api.tongpeople.com/v1/consent-links/12345' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'

# Worker self-access
curl -X GET 'https://api.tongpeople.com/v1/consent-links/12345?fields=privacy-safe' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'

# With full relations
curl -X GET 'https://api.tongpeople.com/v1/consent-links/12345?include=relations&audit=true' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'
```

## Compliance Use Cases

### Data Protection Impact Assessment (DPIA)
- **Risk Assessment:** Individual consent record analysis for privacy risks
- **Compliance Verification:** Ensure proper consent collection and management
- **Data Flow Mapping:** Trace consent through processing activities
- **Rights Implementation:** Verify data subject rights are properly supported

### Regulatory Audit Support
- **Evidence Collection:** Provide detailed consent records for compliance audits
- **Timeline Reconstruction:** Show complete consent collection and management timeline
- **Cross-reference Validation:** Verify consent records against other processing activities
- **Documentation Standards:** Meet regulatory documentation requirements

This endpoint provides the detailed privacy record access essential for both administrative consent management and data subject rights fulfillment in the construction workforce context.