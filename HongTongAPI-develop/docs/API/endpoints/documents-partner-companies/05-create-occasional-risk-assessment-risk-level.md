# Create Partner Company Occasional Risk Assessment Document (Risk Level Mode)

Creates an occasional (event-driven) risk assessment document for a partner company using risk level mode. This document is used for specific risk evaluations triggered by changes in construction conditions, new hazards, or incident responses.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/occasional-risk-assessments/risk-level`
- **Method**: `POST`
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyOccasionalRiskLevelAssessmentDocument`

## Authentication & Authorization

- **Authentication**: Bearer token required (`JWTUserGuard`)
- **Authorization**: Role-based access (`RoleGuard`)
- **Allowed Roles**:
  - **Contractor Level** (hierarchy strength: 0): `OWNER`, `CO_OWNER`, `MANAGER`
  - **Partner Company Level** (hierarchy strength: 1): `OWNER`, `CO_OWNER`, `MANAGER`
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `EmergencySirenGuard`, `RoleGuard`

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the occasional risk assessment document will be created |

### Request Body

```typescript
{
  "tongPlaceUUID": string,           // TongPlace (construction site) UUID
  "contractorUUID": string,          // Contractor UUID (site owner)
  "approveLineUUID": string,         // Approval workflow UUID
  "type": string,                    // Document API path type
  "startDate": string,               // Work period start date (ISO 8601)
  "endDate": string,                 // Work period end date (ISO 8601)
  "timeZone": string,               // Client timezone (IANA format)
  "riskMode": string,               // Risk level mode
  "constructionTypes": Array<OccasionalRiskLevelConstructionTypeItem>,  // Construction work categories with review items
  "isUseOptionalInformationInput": boolean,  // Whether to use optional information
  "optionalInformation": OptionalInformation  // Additional risk information
}
```

#### Body Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `tongPlaceUUID` | string | Yes | Must be valid UUID v4 | The construction site where work will be performed |
| `contractorUUID` | string | No | Must be valid UUID v4 | The contractor UUID (site owner) |
| `approveLineUUID` | string | Yes | Must be valid UUID v4 | The approval workflow for this document |
| `type` | string | Yes | Must be valid DOCUMENT_API_PATH_ENUM | Document type identifier |
| `startDate` | string | Yes | Must be valid ISO 8601 date | Work period start date |
| `endDate` | string | Yes | Must be valid ISO 8601 date | Work period end date |
| `timeZone` | string | No | Must be valid IANA timezone | Client's timezone |
| `riskMode` | string | Yes | Must be valid RiskLevelMode enum | Risk assessment mode |
| `constructionTypes` | Array | Yes | Must be valid array | Construction work categories with enhanced review items |
| `isUseOptionalInformationInput` | boolean | No | Boolean value | Whether optional information is provided |
| `optionalInformation` | Object | No | Valid OptionalInformation schema | Additional risk factors and safety measures |

#### Occasional Risk Level Construction Type Item Structure

```typescript
{
  "majorCategory": {
    "uuid": string,      // Major category UUID (optional)
    "text": string,      // Major category description
    "subCategories": Array<{
      "uuid": string,    // Sub category UUID (optional)
      "text": string,    // Sub category description
      "reviewItems": Array<{
        "text": string,           // Review item description
        "isCompleted": boolean,   // Completion status
        "completionDate": string, // Completion date (ISO 8601)
        "notes": string          // Additional notes
      }>,
      "riskFactorCategories": Array<RiskFactorCategory>
    }>
  }
}
```

#### Optional Information Structure

```typescript
{
  "preliminaryResearch": {
    "description": string,     // Research description
    "files": Array<string>     // Associated file references
  },
  "takeActionResults": Array<{
    "description": string,     // Action result description
    "images": Array<string>    // Result image references
  }>,
  "aChaAccidents": Array<{
    "description": string,     // Near-miss accident description
    "date": string,           // Incident date
    "location": string        // Incident location
  }>
}
```

### Request Example

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
  "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
  "type": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
  "startDate": "2024-02-01T09:00:00.000Z",
  "endDate": "2024-02-07T18:00:00.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "ENHANCED",
  "constructionTypes": [{
    "majorCategory": {
      "text": "화재위험작업 (Fire Risk Work)",
      "subCategories": [{
        "text": "용접작업 (Welding Work)",
        "reviewItems": [{
          "text": "용접 허가증 확인",
          "isCompleted": false,
          "completionDate": null,
          "notes": "작업 전 필수 확인사항"
        }],
        "riskFactorCategories": [{
          "text": "화재 발생 위험 (Fire Hazard)",
          "riskCounterMeasureCategory": {
            "text": "소화기 배치 및 화재 감시자 배치"
          },
          "constructionStartDate": "2024-02-01T09:00:00.000Z",
          "constructionEndDate": "2024-02-07T18:00:00.000Z",
          "riskLevel": "HIGH"
        }]
      }]
    }
  }],
  "isUseOptionalInformationInput": true,
  "optionalInformation": {
    "preliminaryResearch": {
      "description": "현장 화재위험 요소 사전 조사",
      "files": []
    },
    "takeActionResults": [],
    "aChaAccidents": [{
      "description": "유사 현장에서의 용접 스파크로 인한 화재 아차사고",
      "date": "2024-01-25T14:30:00.000Z",
      "location": "3층 용접 작업장"
    }]
  }
}
```

## Response

### Success Response (200 OK)

Returns the created occasional risk assessment document.

```typescript
{
  occasionalAssessmentDocument: {
    _id: string,                    // MongoDB document ID
    authorName: string,             // Document author name
    tongPlace: TongPlaceDocument,   // Associated TongPlace
    contractor: ContractorDocument, // Associated contractor
    partnerCompany: PartnerCompanyDocument,  // Associated partner company
    approvalLine: ApprovalLine,     // Approval workflow
    documentType: string,           // Document type
    riskMode: string,              // Risk assessment mode
    startedAt: Date,               // Work period start
    endedAt: Date,                 // Work period end
    constructionTypes: Array<OccasionalRiskLevelConstructionTypeItem>,  // Enhanced risk categories
    optionalInformation: OptionalInformation,  // Additional risk information
    createdAt: Date,               // Document creation time
    updatedAt: Date,               // Last update time
    status: string,                // Document status
    reviewProgress: {              // Review completion progress
      totalItems: number,
      completedItems: number,
      completionPercentage: number
    }
  }
}
```

### Success Response Example

```json
{
  "occasionalAssessmentDocument": {
    "_id": "657123456789abcdef012347",
    "authorName": "이안전",
    "tongPlace": {
      "uuid": "123e4567-e89b-12d3-a456-426614174000",
      "name": "서울 건설현장 A"
    },
    "contractor": {
      "uuid": "456e4567-e89b-12d3-a456-426614174001",
      "name": "대한건설"
    },
    "partnerCompany": {
      "uuid": "789e4567-e89b-12d3-a456-426614174003",
      "name": "협력건설"
    },
    "documentType": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
    "riskMode": "ENHANCED",
    "startedAt": "2024-02-01T00:00:00.000Z",
    "endedAt": "2024-02-07T14:59:59.999Z",
    "status": "DRAFT",
    "reviewProgress": {
      "totalItems": 1,
      "completedItems": 0,
      "completionPercentage": 0
    },
    "createdAt": "2024-02-01T10:30:00.000Z",
    "updatedAt": "2024-02-01T10:30:00.000Z"
  }
}
```

### Error Responses

| Status Code | Response Type | Description |
|-------------|---------------|-------------|
| 400 | `BadRequestResponse` | Invalid request parameters, validation errors, or missing required entities |
| 401 | `UnAuthorizationResponse` | Invalid or missing authentication token |
| 403 | `ForbiddenRequestResponse` | Insufficient permissions for the operation |
| 408 | - | Request timeout during processing |
| 409 | `ConflictResponse` | Resource conflict or overlapping assessment period |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **Permission Profile Validation**: Validates user's partner company permission profile
2. **Enhanced Construction Types**: Processes review items with user attribution
3. **Optional Information Integration**: Handles preliminary research, action results, and accident data
4. **Review Item Assignment**: Automatically assigns review items to the creating user
5. **Approval Workflow**: Integrates with approval line system
6. **Progress Tracking**: Initializes review progress tracking

## Implementation Details

### Service Layer
- Uses `DocumentsService.createOccasionalRiskLevelAssessmentDocument()`
- Enhanced permission profile validation
- Review item user attribution with permission profile linking

### Key Features
- **Review Items**: Enhanced tracking with completion status and notes
- **Optional Information**: Comprehensive additional risk data support
- **User Attribution**: Automatic assignment of review items to creating user
- **Progress Tracking**: Built-in completion percentage calculation

### Database Operations
- **MongoDB**: Document creation with enhanced schema
- **MySQL**: Permission profile and approval line validation
- **User Attribution**: Links review items to specific users with permission profiles

## Usage Examples

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
    "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
    "type": "OCCASIONAL_RISK_LEVEL_ASSESSMENT",
    "startDate": "2024-02-01T09:00:00.000Z",
    "endDate": "2024-02-07T18:00:00.000Z",
    "riskMode": "ENHANCED",
    "constructionTypes": [...],
    "isUseOptionalInformationInput": true,
    "optionalInformation": {...}
  }'
```

### JavaScript/TypeScript Example

```typescript
const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/occasional-risk-assessments/risk-level', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tongPlaceUUID: '123e4567-e89b-12d3-a456-426614174000',
    contractorUUID: '456e4567-e89b-12d3-a456-426614174001',
    approveLineUUID: '789e4567-e89b-12d3-a456-426614174002',
    type: 'OCCASIONAL_RISK_LEVEL_ASSESSMENT',
    startDate: '2024-02-01T09:00:00.000Z',
    endDate: '2024-02-07T18:00:00.000Z',
    riskMode: 'ENHANCED',
    constructionTypes: constructionTypesArray,
    isUseOptionalInformationInput: true,
    optionalInformation: optionalInfoObject
  }),
});

const result = await response.json();
```

## Related Endpoints

- [Create Occasional Risk Assessment (Frequency Mode)](./06-create-occasional-risk-assessment-frequency.md)
- [Create Regular Risk Assessment](./04-create-regular-risk-assessment.md)
- [Update Review Items](./update-review-items.md)
- [Complete Review Items](./complete-review-items.md)

## Notes

- Risk level mode focuses on detailed risk evaluation with enhanced review tracking
- Review items are automatically attributed to the creating user with their permission profile
- Optional information provides comprehensive context for risk assessment decisions
- Progress tracking enables real-time monitoring of assessment completion
- The enhanced schema supports complex risk scenarios and detailed documentation