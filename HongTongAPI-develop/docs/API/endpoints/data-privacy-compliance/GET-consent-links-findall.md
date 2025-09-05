# Retrieve All Consent Links - Administrative Privacy Management API

## Overview
**Endpoint:** `GET /v1/consent-links`
**Controller:** ConsentLinksController.findAll
**Purpose:** Retrieve all consent links for administrative privacy management, GDPR compliance monitoring, and audit trail maintenance

## Business Context
This API supports privacy officers and administrators in managing consent for construction workforce data processing:
- **GDPR Article 30** compliance for processing activity records
- **Korean PIPA** administrative oversight requirements
- **Construction industry** consent monitoring across international projects
- **Audit trail management** for 625,000+ worker consent records
- **Privacy officer dashboard** functionality for compliance monitoring

## Authentication & Authorization
- **Recommended Authentication:** `JWTBackOfficeAdminGuard` for administrative access
- **Role Requirements:** 
  - Privacy Officers (Data Protection Officers)
  - HR Administrators
  - Site Administrators with privacy management permissions
  - Compliance Auditors (read-only access)
- **Audit Logging:** All access should be logged per GDPR Article 30 requirements
- **Data Minimization:** Only return data necessary for administrative purposes

## Request Specification

### HTTP Method
```http
GET /v1/consent-links
```

### Request Headers
```http
Authorization: Bearer <jwt_token>
Accept: application/json
```

### Query Parameters (Future Enhancement Recommendations)
*Note: Current implementation returns all records. Recommended enhancements for production use:*

```http
GET /v1/consent-links?limit=50&offset=0&state=SENDING&tongPlaceUUID=123e4567-e89b-12d3-a456-426614174000
```

**Recommended Parameters:**
- `limit`: Number of records to return (default: 50, max: 1000)
- `offset`: Pagination offset (default: 0)
- `state`: Filter by consent link state
- `tongPlaceUUID`: Filter by construction site
- `contractorUUID`: Filter by contractor organization
- `createdAfter`: Filter by creation date range
- `createdBefore`: Filter by creation date range
- `transactionUUID`: Filter by batch transaction

## Response Specification

### Success Response (200 OK)

**Current Implementation Note:** The service currently returns a placeholder string. Below is the expected production response format:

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
      "targetUserState": "NEED_PASSWORD_SET",
      "targetUserStateIndex": 0,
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
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "deletedAt": null,
      
      // Relationship data
      "targetUser": {
        "uuid": "jkl4567-e89b-12d3-a456-426614174006",
        "phone": "+821012345678",
        "name": "김철수",
        "userState": "NEED_PASSWORD_SET"
      },
      "tongPlace": {
        "uuid": "789e0123-e89b-12d3-a456-426614174002",
        "name": "서울 건설 현장 A",
        "address": "서울시 강남구 테헤란로 123"
      },
      "contractor": {
        "uuid": "abc4567-e89b-12d3-a456-426614174003",
        "companyName": "건설회사A",
        "businessRegistrationNumber": "123-45-67890"
      },
      "team": {
        "uuid": "def7890-e89b-12d3-a456-426614174004",
        "teamName": "토목팀"
      },
      "jobTitle": {
        "uuid": "ghi0123-e89b-12d3-a456-426614174005",
        "jobTitleName": "현장관리자"
      }
    }
  ],
  "meta": {
    "totalCount": 1250,
    "currentPage": 1,
    "totalPages": 25,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "message": "Consent links retrieved successfully",
  "statusCode": 200,
  "timestamp": "2024-01-15T09:00:00.000Z"
}
```

### Current Implementation Response
```json
"This action returns all consentLinks"
```

## Error Responses

### 401 Unauthorized
```json
{
  "message": "Authentication required for consent records access",
  "error": "Unauthorized",
  "statusCode": 401
}
```

### 403 Forbidden
```json
{
  "message": "Insufficient privileges for consent records access. Privacy officer role required.",
  "error": "Forbidden",
  "statusCode": 403
}
```

### 500 Internal Server Error
```json
{
  "message": "Failed to retrieve consent records",
  "error": "Internal Server Error",
  "statusCode": 500
}
```

## Business Logic & Use Cases

### Privacy Officer Dashboard
- **Consent Status Monitoring:** Track consent collection progress across construction sites
- **Compliance Reporting:** Generate reports for GDPR/PIPA compliance audits
- **Worker Registration Progress:** Monitor new worker onboarding completion rates
- **Expired Consent Management:** Identify and follow up on expired consent links

### Audit Trail Management
- **Processing Activity Records:** Maintain comprehensive logs per GDPR Article 30
- **Data Subject Rights:** Support data subject access requests (GDPR Article 15)
- **Consent Withdrawal Tracking:** Monitor when workers withdraw consent
- **Cross-border Processing:** Track consent for international data transfers

### Administrative Workflows
- **Batch Processing Status:** Monitor bulk consent link creation results
- **Error Resolution:** Identify failed consent delivery for follow-up
- **Site-specific Management:** Filter by construction site for targeted administration
- **Contractor Compliance:** Monitor contractor-specific consent collection rates

## Data Privacy Implications

### Personal Data Exposure
This endpoint returns sensitive personal data requiring protection:
- **Identity Information:** Name, birth date, nationality
- **Contact Information:** Phone numbers with locale data
- **Employment Information:** Company affiliations, job titles, teams
- **System Information:** User states, registration progress

### Access Control Requirements
- **Role-based Access:** Only authorized privacy officers should access
- **Logging Required:** All access must be logged for audit purposes
- **Data Minimization:** Consider field-level permissions for different roles
- **Retention Awareness:** Data subject to retention and deletion policies

## GDPR Compliance Features

### Article 30 - Records of Processing Activities
```json
{
  "processingActivity": "Consent Link Management",
  "controller": "TongPeople Construction Platform",
  "purposes": [
    "Worker registration consent collection",
    "GDPR compliance monitoring",
    "Privacy officer administration"
  ],
  "dataCategories": [
    "Identity data",
    "Contact information", 
    "Employment records",
    "Consent records"
  ],
  "dataSubjects": ["Construction workers", "Site personnel"],
  "recipients": ["HR administrators", "Privacy officers"],
  "retention": "Until employment relationship ends plus 7 years"
}
```

### Data Subject Rights Support
- **Access Requests:** Support for individual worker data access (Article 15)
- **Rectification:** Enable correction of incorrect consent data (Article 16)
- **Erasure:** Support for right to be forgotten (Article 17)
- **Portability:** Export consent records in structured format (Article 20)

## Implementation Recommendations

### Production Enhancement Required
The current implementation returns a placeholder string. Recommended implementation:

```typescript
async findAll(
  limit: number = 50,
  offset: number = 0,
  filters: ConsentLinkFilters = {}
): Promise<ConsentLinkListResponse> {
  const queryBuilder = this.consentLinksRepository
    .createQueryBuilder('consentLink')
    .leftJoinAndSelect('consentLink.targetUser', 'targetUser')
    .leftJoinAndSelect('consentLink.tongPlace', 'tongPlace')
    .leftJoinAndSelect('consentLink.contractor', 'contractor')
    .leftJoinAndSelect('consentLink.partnerCompany', 'partnerCompany')
    .leftJoinAndSelect('consentLink.team', 'team')
    .leftJoinAndSelect('consentLink.jobTitle', 'jobTitle');

  // Apply filters
  if (filters.state) {
    queryBuilder.andWhere('consentLink.state = :state', { state: filters.state });
  }
  
  if (filters.tongPlaceUUID) {
    queryBuilder.andWhere('consentLink.tongPlaceUUID = :tongPlaceUUID', { 
      tongPlaceUUID: filters.tongPlaceUUID 
    });
  }

  // Pagination
  const [consentLinks, totalCount] = await queryBuilder
    .skip(offset)
    .take(limit)
    .getManyAndCount();

  return {
    data: consentLinks,
    meta: {
      totalCount,
      currentPage: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(totalCount / limit),
      hasNextPage: offset + limit < totalCount,
      hasPreviousPage: offset > 0
    }
  };
}
```

### Security Enhancements
- **Field-level Permissions:** Hide sensitive data based on user role
- **Rate Limiting:** Implement throttling for bulk data access
- **Audit Logging:** Log all access with user context and timestamp
- **Data Masking:** Mask personal data for non-privileged users

## Related Endpoints
- `POST /v1/consent-links` - Create new consent links
- `GET /v1/consent-links/{id}` - Retrieve specific consent link
- `PATCH /v1/consent-links/{id}` - Update consent link status
- `DELETE /v1/consent-links/{id}` - Remove consent link (Right to Erasure)

## Code Examples

### TypeScript Implementation
```typescript
import { ConsentLinksService } from './consent-links.service';

// Privacy officer dashboard data retrieval
const getConsentLinksForDashboard = async (
  tongPlaceUUID?: string,
  state?: ConsentLinkStateEnum
) => {
  try {
    const filters = {
      ...(tongPlaceUUID && { tongPlaceUUID }),
      ...(state && { state })
    };

    const consentLinks = await consentLinksService.findAll(50, 0, filters);
    
    // Analytics for dashboard
    const analytics = {
      totalLinks: consentLinks.meta.totalCount,
      sendingCount: consentLinks.data.filter(link => link.state === 'SENDING').length,
      arrivedCount: consentLinks.data.filter(link => link.state === 'ARRIVED').length,
      expiredCount: consentLinks.data.filter(link => link.state === 'EXPIRED').length,
      failureCount: consentLinks.data.filter(link => link.state === 'SENDING_FAILURE').length
    };

    return { consentLinks, analytics };
  } catch (error) {
    console.error('Failed to retrieve consent links:', error);
    throw error;
  }
};
```

### cURL Example
```bash
# Get all consent links with authentication
curl -X GET 'https://api.tongpeople.com/v1/consent-links' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'

# With query parameters (future enhancement)
curl -X GET 'https://api.tongpeople.com/v1/consent-links?limit=25&state=SENDING&tongPlaceUUID=789e0123-e89b-12d3-a456-426614174002' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Accept: application/json'
```

## Compliance Monitoring Use Cases

### Construction Site Privacy Management
- **Site-specific Consent:** Monitor consent collection per construction site
- **Contractor Compliance:** Track consent rates by contracting companies
- **International Projects:** Ensure cross-border consent compliance
- **Subcontractor Oversight:** Monitor consent collection by partner companies

### Regulatory Reporting
- **GDPR Audit Reports:** Generate compliance reports for EU regulators
- **PIPA Compliance:** Korean regulatory reporting and oversight
- **Data Breach Response:** Rapid identification of affected consent records
- **Privacy Impact Assessments:** Data for DPIA evaluations

This endpoint serves as the foundation for administrative privacy management, enabling compliance officers to monitor and maintain consent records for the construction workforce across multiple jurisdictions and regulatory frameworks.