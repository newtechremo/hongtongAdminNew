# Create First Risk Assessment Document

Creates a new first (initial) risk assessment document for a contractor's construction project. This is the foundational safety assessment document required for all construction activities.

## Endpoint Details

- **URL**: `/v1/documents/contractors/:contractorUUID`
- **Method**: `POST`
- **Content Type**: `application/json`

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status check
- `RoleGuard` - Role-based access control

### Required Roles
User must have one of these roles for the specified contractor:
- `OWNER` - Full contractor access
- `CO_OWNER` - Co-ownership permissions  
- `MANAGER` - Management-level access

### Authorization Header
```
Authorization: Bearer <JWT_TOKEN>
```

## Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID) | Yes | UUID of the contractor for whom the risk assessment is being created |

## Request Body

### Schema: `CreateContractorFirstRiskAssessmentDocumentBodyDto`

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `tongPlaceUUID` | string (UUID) | Yes | UUID of the construction site | Valid UUID v4 |
| `partnerCompanyUUID` | string (UUID) | No | UUID of partner company (if applicable) | Valid UUID v4 |
| `approveLineUUID` | string (UUID) | Yes | UUID of the approval workflow | Valid UUID v4 |
| `type` | string (enum) | Yes | Document API path type | Must match endpoint type |
| `startDate` | string (ISO Date) | Yes | Work period start date | ISO 8601 format |
| `endDate` | string (ISO Date) | Yes | Work period end date | ISO 8601 format |
| `timeZone` | string (enum) | No | Client timezone identifier | IANA timezone |
| `riskMode` | string (enum) | Yes | Risk assessment mode | `RiskLevel` or `Frequency` |
| `constructionTypes` | array | Yes | Construction work categories | Array of construction type objects |

### Construction Type Structure
Each construction type object contains:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `majorCategory` | object | Yes | Primary work category |
| `majorCategory.uuid` | string (UUID) | No | Category UUID (if existing) |
| `majorCategory.text` | string | Yes | Category description |
| `majorCategory.subCategories` | array | Yes | Sub-categories array |

### Sub-category Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Sub-category UUID |
| `text` | string | Yes | Sub-category description |
| `riskFactorCategories` | array | Yes | Risk factor array |

### Risk Factor Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Risk factor UUID |
| `text` | string | Yes | Risk factor description |
| `riskCounterMeasureCategory` | object | Yes | Counter-measure details |
| `constructionStartDate` | string (ISO Date) | Yes | Construction start date |
| `constructionEndDate` | string (ISO Date) | Yes | Construction end date |
| `riskLevel` | string (enum) | Yes | Risk level: `HIGH`, `MEDIUM`, `LOW` |

### Counter-measure Structure
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `uuid` | string (UUID) | No | Counter-measure UUID |
| `text` | string | Yes | Counter-measure description |

## Example Request

```json
{
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440001",
  "approveLineUUID": "550e8400-e29b-41d4-a716-446655440002",
  "type": "FIRST_RISK_ASSESSMENT",
  "startDate": "2024-01-15T00:00:00.000Z",
  "endDate": "2024-03-15T23:59:59.000Z",
  "timeZone": "Asia/Seoul",
  "riskMode": "RiskLevel",
  "constructionTypes": [
    {
      "majorCategory": {
        "text": "토공사",
        "subCategories": [
          {
            "text": "굴착작업",
            "riskFactorCategories": [
              {
                "text": "토사붕괴 위험",
                "riskCounterMeasureCategory": {
                  "text": "안전시설 설치 및 점검"
                },
                "constructionStartDate": "2024-01-15T00:00:00.000Z",
                "constructionEndDate": "2024-02-15T23:59:59.000Z",
                "riskLevel": "HIGH"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

## Response

### Success Response (200 OK)

#### Schema: `CreateFirstAssessmentDocumentSuccessResponse`

| Field | Type | Description |
|-------|------|-------------|
| `_id` | string | MongoDB document ID |
| `uuid` | string | Document UUID |
| `isSingleTongPlaceDocument` | boolean | Whether this is a single site document |
| `contractor` | object | Contractor information |
| `partnerCompany` | object | Partner company information (if applicable) |
| `tongPlace` | object | Construction site information |
| `kind` | string | Document type identifier |
| `startedAt` | string (ISO Date) | Work period start |
| `endedAt` | string (ISO Date) | Work period end |
| `isApproved` | boolean | Overall approval status |
| `approvalLine` | object | Approval workflow details |
| `constructionTypes` | array | Construction type details with risk assessments |
| `riskLevelMode` | string | Risk assessment mode used |
| `createdAt` | string (ISO Date) | Document creation timestamp |
| `updatedAt` | string (ISO Date) | Last modification timestamp |

### Contractor Information Structure
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Contractor UUID |
| `name` | string | Contractor company name |
| `contractorCoordinated` | array | Location coordinates [longitude, latitude] |

### Approval Line Structure
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Approval line UUID |
| `name` | string | Approval line name |
| `approvalItemList` | array | List of approval items/approvers |

### Approval Item Structure
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string | Approver UUID |
| `ownerUUID` | string | Approver user UUID |
| `sequenceNo` | number | Approval sequence order |
| `name` | string | Approver name |
| `approvalState` | boolean | Whether approved by this person |
| `approvalItemPosition` | string | Approver position/title |
| `workersRepresentationStatus` | boolean | Whether this person represents workers |
| `profileUUID` | string | Approver profile UUID |
| `signImageURL` | string | Digital signature image URL |

### Example Success Response

```json
{
  "firstAssessmentDocument": {
    "_id": "65a1b2c3d4e5f6789abcdef0",
    "uuid": "550e8400-e29b-41d4-a716-446655440003",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "대한건설",
      "contractorCoordinated": [127.0276, 37.4979]
    },
    "tongPlace": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "서울역 재개발현장",
      "tongPlaceCoordinated": [126.9784, 37.5547]
    },
    "kind": "first-risk-assessment-documents",
    "startedAt": "2024-01-15T00:00:00.000Z",
    "endedAt": "2024-03-15T23:59:59.000Z",
    "isApproved": false,
    "approvalLine": {
      "uuid": "550e8400-e29b-41d4-a716-446655440002",
      "name": "시공사 안전관리 승인라인",
      "approvalItemList": [
        {
          "uuid": "550e8400-e29b-41d4-a716-446655440004",
          "ownerUUID": "550e8400-e29b-41d4-a716-446655440005",
          "sequenceNo": 1,
          "name": "김안전",
          "approvalState": false,
          "approvalItemPosition": "안전관리자",
          "workersRepresentationStatus": true,
          "profileUUID": "550e8400-e29b-41d4-a716-446655440006",
          "signImageURL": "https://example.s3.amazonaws.com/signatures/kim.png"
        }
      ]
    },
    "constructionTypes": [
      {
        "_id": "65a1b2c3d4e5f6789abcdef1",
        "majorCategory": {
          "uuid": "550e8400-e29b-41d4-a716-446655440007",
          "text": "토공사",
          "subRiskCategories": [
            {
              "uuid": "550e8400-e29b-41d4-a716-446655440008",
              "text": "굴착작업",
              "riskFactorCategories": [
                {
                  "uuid": "550e8400-e29b-41d4-a716-446655440009",
                  "text": "토사붕괴 위험",
                  "counterMeasureCategory": {
                    "uuid": "550e8400-e29b-41d4-a716-44665544000a",
                    "text": "안전시설 설치 및 점검"
                  }
                }
              ]
            }
          ]
        },
        "constructionStartDate": "2024-01-15T00:00:00.000Z",
        "constructionEndDate": "2024-02-15T23:59:59.000Z"
      }
    ],
    "riskLevelMode": "RiskLevel",
    "createdAt": "2024-01-10T12:00:00.000Z",
    "updatedAt": "2024-01-10T12:00:00.000Z"
  }
}
```

## Error Responses

### 400 Bad Request
Invalid request data or validation errors.

```json
{
  "statusCode": 400,
  "message": [
    "tongPlaceUUID must be a UUID",
    "startDate must be a valid ISO 8601 date string",
    "constructionTypes should not be empty"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Missing or invalid JWT token.

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
User lacks required role permissions for the contractor.

```json
{
  "statusCode": 403,
  "message": "Access denied. Required role: OWNER, CO_OWNER, or MANAGER for contractor.",
  "error": "Forbidden"
}
```

### 408 Request Timeout
Long-running transaction exceeded timeout limit.

```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request Timeout"
}
```

### 409 Conflict
Document creation conflict (e.g., duplicate documents).

```json
{
  "statusCode": 409,
  "message": "First risk assessment document already exists for this contractor and period.",
  "error": "Conflict"
}
```

### 429 Too Many Requests
Rate limit exceeded.

```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
Server-side error during processing.

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
Temporary service disruption.

```json
{
  "statusCode": 503,
  "message": "Service Unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic

### Document Creation Process
1. **Validation**: Request data validation including UUIDs, dates, and required fields
2. **Authorization Check**: Verify user has required role for contractor
3. **Entity Verification**: Confirm contractor, site, and approval line exist
4. **Risk Assessment Processing**: Process construction types and risk categories
5. **Transaction Creation**: Create document in MongoDB with MySQL transaction support
6. **Approval Workflow**: Initialize approval process
7. **Notification**: Send FCM notifications to approvers

### Risk Mode Behavior
- **RiskLevel Mode**: Uses traditional high/medium/low risk classification
- **Frequency Mode**: Uses frequency-intensity matrix for risk calculation

### Partner Company Handling
- When `partnerCompanyUUID` is provided, document is created for partner company work
- Partner company must have active relationship with contractor and site

### Approval Workflow
- Document enters "Pending Approval" state upon creation
- Sequential approval process based on approval line configuration
- All approvers must approve before document becomes active
- FCM notifications sent to pending approvers

## Integration Points

### Database Operations
- **MySQL**: Stores contractor, user, and approval entities
- **MongoDB**: Stores document structure and risk assessment data
- **Cross-database transactions**: Ensures data consistency

### File Management
- Document supports file attachments through related endpoints
- Files stored in AWS S3 with contractor-specific prefixes
- File metadata tracked in document structure

### Notifications
- **FCM Push Notifications**: Real-time notifications to mobile apps
- **Email Notifications**: Backup notification channel for critical approvals
- **In-app Notifications**: Web application notification center

### Compliance
- Document structure complies with Korean construction safety regulations
- Automatic audit trail creation for regulatory compliance
- Retention policy enforcement for legal requirements

## Performance Considerations

### Transaction Timeouts
- Long-running transactions supported up to 10 minutes
- Complex risk assessments may require extended processing time
- Automatic retry mechanisms for transient failures

### Caching Strategy
- Approval line data cached in Redis for performance
- Risk category templates cached for faster document creation
- User role information cached to reduce authorization overhead

### Scalability
- Asynchronous processing for heavy operations
- Database connection pooling for concurrent requests
- CDN integration for static content delivery

This endpoint serves as the foundation for contractor safety documentation, establishing the initial risk profile that guides all subsequent safety activities on the construction site.