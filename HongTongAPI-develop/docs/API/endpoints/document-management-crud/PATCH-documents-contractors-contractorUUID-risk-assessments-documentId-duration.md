# Risk Assessment Document Duration Modification API

## Overview
**PATCH** `/v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/duration`

This endpoint allows authorized users to modify the duration (validity period) of risk assessment documents for contractors. This is a critical safety compliance endpoint that manages document lifecycle according to Korean construction safety regulations, ensuring that risk assessments remain valid and current for ongoing construction work.

## Authentication & Authorization

### Authentication Requirements
- **Guard**: `JWTUserGuard` - Requires valid JWT access token
- **Health Check**: `HealthStatusCheckGuard` - System health verification
- **Emergency Check**: `EmergencySirenGuard` - Emergency state verification
- **Authorization**: `RoleGuard` with contractor-specific role requirements

### Authorization Rules
**Required Roles**: Users must have one of the following roles for the specified contractor:
- `OWNER` - Contractor owner with full document management rights
- `CO_OWNER` - Contractor co-owner with document modification privileges
- `MANAGER` - Contractor manager with supervisory document access

**Role Hierarchy**: Hierarchical strength level 0 (highest level of access required for document modifications)

## Request Structure

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contractorUUID` | string (UUID v4) | ✅ | Unique identifier of the contractor owning the document |
| `documentId` | string (MongoDB ObjectId) | ✅ | Unique identifier of the risk assessment document |

### Request Body
```json
{
  "startedAt": "2023-12-01T00:00:00.000Z",
  "endedAt": "2023-12-31T23:59:59.999Z"
}
```

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `startedAt` | string (ISO Date) | ❌ | Must be valid ISO date string | Document validity start date |
| `endedAt` | string (ISO Date) | ❌ | Must be valid ISO date string | Document validity end date |

**Validation Rules**:
- At least one of `startedAt` or `endedAt` must be provided
- If both dates are provided, `startedAt` must be less than `endedAt`
- If only `startedAt` is provided, it must be less than the existing `endedAt`
- If only `endedAt` is provided, it must be greater than the existing `startedAt`

## Business Logic & Compliance

### Korean Construction Safety Regulations
Risk assessment documents in Korean construction sites must adhere to specific regulatory requirements:

1. **Validity Periods**: Risk assessments must have defined start and end dates that align with actual construction work periods
2. **Compliance Monitoring**: Document durations are tracked for regulatory compliance reporting
3. **Active Period Management**: Only documents with current validity periods are considered active for safety monitoring
4. **Audit Trail**: All duration modifications are logged for regulatory audit purposes

### Duration Management Rules

#### Start Date Modification
- **Partial Update**: If only `startedAt` is modified, the system validates against existing `endedAt`
- **Complete Update**: If both dates are provided, full validation is performed
- **Constraint Check**: New start date cannot be after the end date (existing or new)

#### End Date Modification
- **Extension**: End dates can be extended to accommodate project timeline changes
- **Reduction**: End dates can be reduced for early project completion
- **Constraint Check**: New end date cannot be before the start date (existing or new)

#### Validation Error Scenarios
1. **Invalid Date Range**: `startedAt` > `endedAt` results in error
2. **Conflicting Dates**: New `startedAt` > existing `endedAt` when only start date is modified
3. **Invalid Extension**: New `endedAt` < existing `startedAt` when only end date is modified

### Document Lifecycle Integration
Duration modifications affect:
- **Active Status**: Documents are considered active when `startedAt` ≤ current date ≤ `endedAt`
- **Compliance Reports**: Duration changes impact regulatory compliance calculations
- **Notification Systems**: Timeline changes may trigger notifications to relevant stakeholders
- **Approval Status**: Duration modifications do not affect existing approval status

## Response Structure

### Success Response (200 OK)
```json
{
  "document": {
    "_id": "64a7b8c9d1e2f3a4b5c6d7e8",
    "kind": "firstriskassessmentdocuments",
    "isSingleTongPlaceDocument": false,
    "contractor": {
      "uuid": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ABC Construction Co.",
      "businessRegisterNumber": "123-45-67890"
    },
    "tongPlace": {
      "uuid": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Seoul Metro Line 9 Extension",
      "address": "Seoul, South Korea"
    },
    "approvalLine": {
      "_id": "64a7b8c9d1e2f3a4b5c6d7e9",
      "approvalItems": [...]
    },
    "authorName": "Kim Min-jun",
    "jobTitle": "Safety Manager",
    "startedAt": "2023-12-01T00:00:00.000Z",
    "endedAt": "2023-12-31T23:59:59.999Z",
    "isApproved": true,
    "createdAt": "2023-11-15T09:30:00.000Z",
    "updatedAt": "2023-12-01T14:20:00.000Z"
  }
}
```

### Response Field Descriptions
| Field | Type | Description |
|-------|------|-------------|
| `document._id` | string | MongoDB ObjectId of the document |
| `document.kind` | string | Document type identifier (e.g., "firstriskassessmentdocuments") |
| `document.contractor` | object | Contractor information including UUID, name, and business registration |
| `document.tongPlace` | object | Construction site information |
| `document.startedAt` | string | Updated document validity start date |
| `document.endedAt` | string | Updated document validity end date |
| `document.isApproved` | boolean | Document approval status (unchanged by duration modification) |
| `document.updatedAt` | string | Timestamp of the last modification |

## Error Responses

### 400 Bad Request - Invalid Date Range
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. startedAt must be less than endedAt",
  "error": "Bad Request"
}
```

### 400 Bad Request - Document Not Found
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다. not found document by document id",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "인증되지 않았습니다.",
  "error": "Unauthorized"
}
```

### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "접근이 거부되었습니다.",
  "error": "Forbidden"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "서버 내부 오류가 발생했습니다.",
  "error": "Internal Server Error"
}
```

## Implementation Examples

### Example 1: Extend Document Duration
```typescript
// Request to extend risk assessment validity period
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64a7b8c9d1e2f3a4b5c6d7e8/duration

// Headers
Authorization: Bearer <jwt_token>
Content-Type: application/json

// Body
{
  "endedAt": "2024-03-31T23:59:59.999Z"
}
```

### Example 2: Adjust Start Date for Delayed Project
```typescript
// Request to adjust start date for project delays
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64a7b8c9d1e2f3a4b5c6d7e8/duration

// Body
{
  "startedAt": "2023-12-15T00:00:00.000Z"
}
```

### Example 3: Complete Duration Update
```typescript
// Request to update both start and end dates
PATCH /v1/documents/contractors/550e8400-e29b-41d4-a716-446655440000/risk-assessments/64a7b8c9d1e2f3a4b5c6d7e8/duration

// Body
{
  "startedAt": "2023-12-01T00:00:00.000Z",
  "endedAt": "2024-06-30T23:59:59.999Z"
}
```

## Database Operations

### Transaction Management
- All duration modifications are performed within MongoDB transactions
- Uses `executeOperationWithTransaction` utility for atomic operations
- Ensures data consistency during concurrent modifications
- Automatic rollback on validation errors

### Document Status Tracking
Duration modifications affect document categorization:
- **Waiting**: `startedAt` > current date
- **Operating**: `startedAt` ≤ current date ≤ `endedAt` 
- **Ended**: `endedAt` < current date

These status categories are used in:
- Dashboard analytics
- Compliance reporting
- Notification systems
- Audit trail generation

## Security Considerations

### Role-Based Access Control
- Document modifications require specific contractor roles
- Role validation occurs before document access
- Hierarchical permission structure prevents unauthorized access
- Emergency siren state verification adds additional security layer

### Data Validation
- Input sanitization prevents injection attacks
- Date format validation ensures data integrity
- Business rule validation maintains regulatory compliance
- Transaction-based operations ensure atomicity

## Compliance & Monitoring

### Regulatory Adherence
- Duration modifications are logged for audit purposes
- Document validity periods align with Korean safety regulations
- Compliance reports include duration change tracking
- Integration with approval workflows maintains regulatory oversight

### Monitoring Integration
- Duration changes trigger system notifications
- Analytics systems track document lifecycle metrics  
- Compliance dashboards reflect updated validity periods
- Audit logs maintain complete modification history

## Related Endpoints

### Document Management
- `GET /v1/documents/contractors/:contractorUUID/risk-assessments` - List contractor documents
- `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/approval-state` - Modify approval status
- `DELETE /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId` - Delete document

### Compliance Monitoring  
- `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID` - Site-wide document overview
- `GET /v1/documents/organizations/:tongPlaceUUID/aggregations/approve-data` - Approval analytics

## Notes

### Performance Considerations
- MongoDB indexing optimizes document retrieval by ID
- Transaction overhead is minimal for single document updates
- Validation logic is optimized for common duration modification patterns

### Business Context
Risk assessment duration management is critical for:
- **Regulatory Compliance**: Meeting Korean construction safety requirements
- **Project Management**: Aligning safety documentation with project timelines
- **Resource Planning**: Ensuring adequate safety oversight during active construction periods
- **Audit Readiness**: Maintaining complete documentation trails for regulatory inspections

This endpoint serves as a key component in the broader document lifecycle management system, ensuring that safety documentation remains current and compliant with regulatory requirements while providing flexibility for project timeline adjustments.