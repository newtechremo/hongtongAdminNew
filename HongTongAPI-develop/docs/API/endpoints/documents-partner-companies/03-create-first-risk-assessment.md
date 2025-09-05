# Create Partner Company First Risk Assessment Document

Creates the initial risk assessment document for a partner company. This is a comprehensive document that establishes the baseline risk evaluation for construction activities.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}`
- **Method**: `POST`
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyFirstAssessmentDocument`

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
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the first risk assessment document will be created |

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
  "constructionTypes": Array<ConstructionTypeItem>  // Construction work categories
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
| `timeZone` | string | No | Must be valid IANA timezone | Client's timezone (defaults to TongPlace timezone) |
| `riskMode` | string | Yes | Must be valid RiskLevelMode enum | Risk assessment mode |
| `constructionTypes` | Array | Yes | Must be valid array of ConstructionTypeItem | List of construction work categories |

#### Construction Type Item Structure

```typescript
{
  "majorCategory": {
    "uuid": string,      // Major category UUID (optional)
    "text": string       // Major category description
  },
  "subCategories": Array<{
    "uuid": string,      // Sub category UUID (optional)
    "text": string,      // Sub category description
    "riskFactorCategories": Array<{
      "uuid": string,               // Risk factor UUID (optional)
      "text": string,              // Risk factor description
      "riskCounterMeasureCategory": {
        "uuid": string,            // Counter measure UUID (optional)
        "text": string            // Counter measure description
      },
      "constructionStartDate": string,  // Construction start date
      "constructionEndDate": string,    // Construction end date
      "riskLevel": string              // Risk level (HIGH, MEDIUM, LOW)
    }>
  }>
}
```

### Request Example

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
  "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
  "type": "FIRST_RISK_ASSESSMENT",
  "startDate": "2023-12-07T09:00:00.000Z",
  "endDate": "2023-12-31T18:00:00.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "STANDARD",
  "constructionTypes": [{
    "majorCategory": {
      "text": "고소작업 (High Altitude Work)"
    },
    "subCategories": [{
      "text": "스카폴드 작업 (Scaffold Work)",
      "riskFactorCategories": [{
        "text": "추락 위험 (Fall Risk)",
        "riskCounterMeasureCategory": {
          "text": "안전벨트 착용 의무화 (Mandatory Safety Belt)"
        },
        "constructionStartDate": "2023-12-07T09:00:00.000Z",
        "constructionEndDate": "2023-12-15T18:00:00.000Z",
        "riskLevel": "HIGH"
      }]
    }]
  }]
}
```

## Response

### Success Response (200 OK)

Returns the created first risk assessment document.

```typescript
{
  success: boolean,
  data: {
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
    constructionTypes: Array<ConstructionTypeItem>,  // Risk categories
    createdAt: Date,               // Document creation time
    updatedAt: Date,               // Last update time
    status: string                 // Document status
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "_id": "657123456789abcdef012345",
    "authorName": "김철수",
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
    "documentType": "FIRST_RISK_ASSESSMENT",
    "riskMode": "STANDARD",
    "startedAt": "2023-12-07T00:00:00.000Z",
    "endedAt": "2023-12-31T14:59:59.999Z",
    "status": "DRAFT",
    "createdAt": "2023-12-07T10:30:00.000Z",
    "updatedAt": "2023-12-07T10:30:00.000Z"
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
| 409 | `ConflictResponse` | Resource conflict or duplicate first assessment |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **Entity Validation**: Validates existence of contractor, TongPlace, approval line, and partner company
2. **Permission Validation**: Ensures user has appropriate permissions within partner company hierarchy
3. **Document Creation**: Creates comprehensive first risk assessment document in MongoDB
4. **Timezone Handling**: Processes dates according to TongPlace timezone settings
5. **Approval Workflow**: Integrates with approval line system for document processing
6. **FCM Notifications**: Triggers notifications to relevant stakeholders

## Implementation Details

### Service Layer
- Uses `DocumentsService.createFirstRiskAssessmentDocument()`
- Executes within dual database transaction (MySQL + MongoDB)
- Parallel entity lookups for performance optimization

### Database Operations
- **MySQL**: Approval line, contractor, TongPlace entity validation
- **MongoDB**: Document storage, contractor, partner company, TongPlace document storage
- **Transaction Management**: Ensures consistency across both databases

### Date Processing
- Converts input dates to TongPlace timezone
- Uses `dateTransformToTongPlaceTimeZoneStartOf()` for consistent time handling
- Supports client-specified timezone override

## Usage Examples

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
    "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
    "type": "FIRST_RISK_ASSESSMENT",
    "startDate": "2023-12-07T09:00:00.000Z",
    "endDate": "2023-12-31T18:00:00.000Z",
    "riskMode": "STANDARD",
    "constructionTypes": [...]
  }'
```

### JavaScript/TypeScript Example

```typescript
const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tongPlaceUUID: '123e4567-e89b-12d3-a456-426614174000',
    contractorUUID: '456e4567-e89b-12d3-a456-426614174001',
    approveLineUUID: '789e4567-e89b-12d3-a456-426614174002',
    type: 'FIRST_RISK_ASSESSMENT',
    startDate: '2023-12-07T09:00:00.000Z',
    endDate: '2023-12-31T18:00:00.000Z',
    riskMode: 'STANDARD',
    constructionTypes: constructionTypesArray
  }),
});

const result = await response.json();
```

## Related Endpoints

- [Create Regular Risk Assessment](./04-create-regular-risk-assessment.md)
- [Create Occasional Risk Assessment](./05-create-occasional-risk-assessment.md)
- [Update Risk Assessment](./update-risk-assessment.md)
- [Create Major Risk Category](./01-create-major-risk-category.md)

## Notes

- This is the foundational document for all subsequent risk assessments
- The document author name is automatically extracted from the JWT token
- All dates are processed and stored according to TongPlace timezone settings
- The document enters the approval workflow immediately upon creation
- FCM notifications are sent to approval line participants