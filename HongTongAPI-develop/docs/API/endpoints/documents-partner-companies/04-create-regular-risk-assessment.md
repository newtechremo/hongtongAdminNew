# Create Partner Company Regular Risk Assessment Document

Creates a regular (periodic) risk assessment document for a partner company. This document is used for ongoing risk evaluations during the construction project lifecycle.

## Endpoint Details

- **URL**: `/v1/documents/partner-companies/{partnerCompanyUUID}/regular-risk-assessments`
- **Method**: `POST`
- **Controller**: `DocumentsPartnerCompaniesController.createPartnerCompanyRegularRiskAssessmentDocument`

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
| `partnerCompanyUUID` | string (UUID v4) | Yes | The UUID of the partner company for which the regular risk assessment document will be created |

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
| `type` | string | Yes | Must be valid DOCUMENT_API_PATH_ENUM | Document type identifier (typically "REGULAR_RISK_ASSESSMENT") |
| `startDate` | string | Yes | Must be valid ISO 8601 date | Work period start date |
| `endDate` | string | Yes | Must be valid ISO 8601 date | Work period end date |
| `timeZone` | string | No | Must be valid IANA timezone | Client's timezone (defaults to TongPlace timezone) |
| `riskMode` | string | Yes | Must be valid RiskLevelMode enum | Risk assessment mode |
| `constructionTypes` | Array | Yes | Must be valid array of ConstructionTypeItem | List of construction work categories |

#### Construction Type Item Structure

Same as [First Risk Assessment](./03-create-first-risk-assessment.md#construction-type-item-structure).

### Request Example

```json
{
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
  "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
  "type": "REGULAR_RISK_ASSESSMENT",
  "startDate": "2024-01-01T09:00:00.000Z",
  "endDate": "2024-01-31T18:00:00.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "STANDARD",
  "constructionTypes": [{
    "majorCategory": {
      "text": "전기공사 (Electrical Work)"
    },
    "subCategories": [{
      "text": "고압전기 작업 (High Voltage Work)",
      "riskFactorCategories": [{
        "text": "감전 위험 (Electrical Shock Risk)",
        "riskCounterMeasureCategory": {
          "text": "절연장비 착용 및 전원차단 (Insulation Equipment & Power Cutoff)"
        },
        "constructionStartDate": "2024-01-01T09:00:00.000Z",
        "constructionEndDate": "2024-01-15T18:00:00.000Z",
        "riskLevel": "HIGH"
      }]
    }]
  }]
}
```

## Response

### Success Response (200 OK)

Returns the created regular risk assessment document along with attendance confirmation list initialization results.

```typescript
{
  success: boolean,
  data: {
    document: {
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
      status: string,                // Document status
      confirmationList: Array<ConfirmationItem>  // Attendance confirmation list
    },
    initializationResult: {
      attendanceHistory: Array<AttendanceRecord>,
      confirmationStatus: string
    }
  }
}
```

### Success Response Example

```json
{
  "success": true,
  "data": {
    "document": {
      "_id": "657123456789abcdef012346",
      "authorName": "박영희",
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
      "documentType": "REGULAR_RISK_ASSESSMENT",
      "riskMode": "STANDARD",
      "startedAt": "2024-01-01T00:00:00.000Z",
      "endedAt": "2024-01-31T14:59:59.999Z",
      "status": "PENDING_APPROVAL",
      "createdAt": "2024-01-01T10:30:00.000Z",
      "updatedAt": "2024-01-01T10:30:00.000Z",
      "confirmationList": [
        {
          "userId": "user123",
          "userName": "김작업자",
          "confirmationStatus": "PENDING",
          "confirmationDate": null
        }
      ]
    },
    "initializationResult": {
      "attendanceHistory": [],
      "confirmationStatus": "INITIALIZED"
    }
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
| 409 | `ConflictResponse` | Resource conflict or duplicate regular assessment for the same period |
| 429 | `TooManyRequestResponse` | Too many requests - rate limiting exceeded |
| 500 | `InternalServerRequestResponse` | Internal server error |
| 503 | `ServiceUnavailableResponse` | Temporary service unavailability |

## Business Logic

1. **Entity Validation**: Validates existence of contractor, TongPlace, approval line, and partner company
2. **Document Creation**: Creates regular risk assessment document in MongoDB
3. **Attendance Integration**: Initializes confirmation list with attendance history
4. **Approval Workflow**: Integrates with approval line system
5. **FCM Notifications**: Triggers notifications to relevant stakeholders
6. **Progress Tracking**: Sets up tracking mechanisms for document completion

## Implementation Details

### Service Layer
- Uses `DocumentsService.createRegularRiskAssessmentDocument()`
- Uses `CheckDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory()`
- Executes within dual database transaction (MySQL + MongoDB)

### Database Operations
- **MongoDB**: Document creation and attendance confirmation list initialization
- **MySQL**: Approval line and entity validation
- **Transaction Management**: Ensures consistency across operations

### Key Differences from First Assessment
- **Attendance Integration**: Automatically initializes confirmation list with attendance data
- **Simplified Date Processing**: Uses direct date assignment rather than timezone transformation
- **Enhanced Tracking**: Includes confirmation and progress tracking mechanisms

## Usage Examples

### cURL Example

```bash
curl -X POST \
  "https://api.hongtong.com/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e4567-e89b-12d3-a456-426614174001",
    "approveLineUUID": "789e4567-e89b-12d3-a456-426614174002",
    "type": "REGULAR_RISK_ASSESSMENT",
    "startDate": "2024-01-01T09:00:00.000Z",
    "endDate": "2024-01-31T18:00:00.000Z",
    "riskMode": "STANDARD",
    "constructionTypes": [...]
  }'
```

### JavaScript/TypeScript Example

```typescript
const response = await fetch('/v1/documents/partner-companies/123e4567-e89b-12d3-a456-426614174000/regular-risk-assessments', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tongPlaceUUID: '123e4567-e89b-12d3-a456-426614174000',
    contractorUUID: '456e4567-e89b-12d3-a456-426614174001',
    approveLineUUID: '789e4567-e89b-12d3-a456-426614174002',
    type: 'REGULAR_RISK_ASSESSMENT',
    startDate: '2024-01-01T09:00:00.000Z',
    endDate: '2024-01-31T18:00:00.000Z',
    riskMode: 'STANDARD',
    constructionTypes: constructionTypesArray
  }),
});

const result = await response.json();
```

## Related Endpoints

- [Create First Risk Assessment](./03-create-first-risk-assessment.md)
- [Create Occasional Risk Assessment](./05-create-occasional-risk-assessment.md)
- [Update Risk Assessment](./update-risk-assessment.md)
- [Confirm Risk Assessment](./confirm-risk-assessment.md)

## Notes

- Regular assessments build upon the foundation established by first risk assessments
- The document automatically integrates with the attendance system for worker confirmation tracking
- Confirmation lists are initialized with current attendance history for immediate use
- FCM notifications are sent to approval line participants and affected workers
- The document enters the approval workflow with enhanced tracking capabilities