# PATCH TongPlace Risk Assessment Document Duration

## Overview

The **PATCH `/v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/duration`** endpoint enables authorized construction site managers to modify the operational duration (start and end dates) of risk assessment documents within their TongPlace (construction site). This endpoint is critical for construction site lifecycle management and ensures that risk assessment documents remain aligned with actual project timelines.

## Endpoint Details

- **Method**: PATCH
- **Path**: `/v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/duration`
- **Controller**: `DocumentsTongPlacesController`
- **Service Method**: `documentsService.modifyOperatingDuration()`
- **Priority**: MEDIUM
- **Category**: Document Management - Construction Site Level

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency status validation
- `RoleGuard` - Role-based access control

### Authorized Roles
- **OWNER** - Construction site owner with full document control
- **CO_OWNER** - Co-owner with site management privileges
- **MANAGER** - Site manager with document modification rights

### Role Hierarchy
```
OWNER (Level 4) > CO_OWNER (Level 3) > MANAGER (Level 2) > COMMON_MEMBER (Level 1) > VIEWER (Level 0)
```

## Request Structure

### Path Parameters

#### `tongPlaceUUID` (required)
- **Type**: string (UUID v4)
- **Format**: Standard UUID format
- **Description**: Unique identifier for the construction site (TongPlace)
- **Validation**: Must be a valid UUID v4 format
- **Example**: `"a1b2c3d4-e5f6-7890-abcd-ef1234567890"`

#### `documentId` (required)
- **Type**: string (MongoDB ObjectId)
- **Format**: 24-character hexadecimal MongoDB ObjectId
- **Description**: Unique identifier for the risk assessment document
- **Validation**: Must be a valid MongoDB ObjectId
- **Example**: `"507f1f77bcf86cd799439011"`

### Request Body

```typescript
interface UpdateDocumentDurationBodyDto {
  startedAt?: Date;  // ISO 8601 date string (optional)
  endedAt?: Date;    // ISO 8601 date string (optional)
}
```

#### Properties

##### `startedAt` (optional)
- **Type**: Date (ISO 8601 string)
- **Format**: ISO 8601 date-time format
- **Description**: New start date for the risk assessment operational period
- **Validation**: Must be a valid ISO date string, must be before `endedAt` if both provided
- **Example**: `"2024-03-15T09:00:00.000Z"`

##### `endedAt` (optional)
- **Type**: Date (ISO 8601 string)
- **Format**: ISO 8601 date-time format
- **Description**: New end date for the risk assessment operational period
- **Validation**: Must be a valid ISO date string, must be after `startedAt` if both provided
- **Example**: `"2024-03-20T18:00:00.000Z"`

### Example Request

```bash
curl -X PATCH \
  'https://api.example.com/v1/documents/tong-places/a1b2c3d4-e5f6-7890-abcd-ef1234567890/risk-assessments/507f1f77bcf86cd799439011/duration' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -d '{
    "startedAt": "2024-03-15T09:00:00.000Z",
    "endedAt": "2024-03-20T18:00:00.000Z"
  }'
```

## Response Structure

### Success Response (200 OK)

```typescript
interface ModifyDurationSuccessResponse {
  document: RiskAssessmentDocumentDocument;
}
```

#### Response Properties

The response contains the complete updated risk assessment document with all its properties:

##### Core Document Properties
- `_id`: MongoDB ObjectId of the document
- `kind`: Document type (e.g., "FirstRiskAssessmentDocument", "RegularRiskAssessmentDocument")
- `startedAt`: Updated start date of the operational period
- `endedAt`: Updated end date of the operational period
- `isSingleTongPlaceDocument`: Boolean indicating if this is a TongPlace-specific document
- `tongPlace`: Complete TongPlace information (site details, location, etc.)
- `authorName`: Name of the document creator
- `jobTitle`: Job title/position of the document author
- `approvalLine`: Approval workflow configuration
- `isApproved`: Boolean indicating if all approval steps are completed
- `createdAt`: Document creation timestamp
- `updatedAt`: Document last modification timestamp

##### TongPlace-Specific Properties
- `contractor`: Associated contractor information (if applicable)
- `partnerCompany`: Associated partner company information (if applicable)
- `constructionTypes`: Array of construction work categories and risk assessments
- `deletedAt`: Soft deletion timestamp (null if active)

### Example Success Response

```json
{
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "kind": "FirstRiskAssessmentDocument",
    "startedAt": "2024-03-15T09:00:00.000Z",
    "endedAt": "2024-03-20T18:00:00.000Z",
    "isSingleTongPlaceDocument": true,
    "tongPlace": {
      "tongPlaceUUID": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "tongPlaceName": "Construction Site Alpha",
      "address": "123 Construction Ave, Seoul, South Korea",
      "businessRegisterNumber": "123-45-67890"
    },
    "authorName": "Kim Site Manager",
    "jobTitle": "현장관리자",
    "approvalLine": {
      "approvalItems": [
        {
          "approverName": "Park Director",
          "approverRole": "MANAGER",
          "isApproved": false
        }
      ]
    },
    "isApproved": false,
    "constructionTypes": [
      {
        "majorCategory": {
          "text": "구조공사",
          "subRiskCategories": [
            {
              "text": "콘크리트 작업",
              "riskFactorCategories": [
                {
                  "text": "낙하물 위험",
                  "constructionStartDate": "2024-03-15T09:00:00.000Z",
                  "constructionEndDate": "2024-03-20T18:00:00.000Z",
                  "riskLevel": "HIGH",
                  "counterMeasureCategory": {
                    "text": "안전모 착용 및 안전망 설치"
                  }
                }
              ]
            }
          ]
        }
      }
    ],
    "createdAt": "2024-03-14T10:30:00.000Z",
    "updatedAt": "2024-03-14T14:15:00.000Z",
    "deletedAt": null
  }
}
```

## Error Responses

### 400 Bad Request

#### Invalid Date Range
```json
{
  "statusCode": 400,
  "message": "startedAt must be less than endedAt",
  "error": "Bad Request"
}
```

#### Document Not Found
```json
{
  "statusCode": 400,
  "message": "not found document by document id",
  "error": "Bad Request"
}
```

#### Invalid Date with Existing Data
```json
{
  "statusCode": 400,
  "message": "endedAt must be greater than startedAt",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access. Valid JWT token required.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions. OWNER, CO_OWNER, or MANAGER role required.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "TongPlace or document not found",
  "error": "Not Found"
}
```

## Business Logic & Validation

### Duration Validation Rules

1. **Single Parameter Updates**:
   - If only `startedAt` is provided: Must be before existing `endedAt`
   - If only `endedAt` is provided: Must be after existing `startedAt`

2. **Dual Parameter Updates**:
   - When both parameters provided: `startedAt` must be before `endedAt`

3. **Date Range Integrity**:
   - All date comparisons ensure operational period validity
   - Prevents invalid time ranges that could affect construction scheduling

### Document State Management

1. **Operational Period Updates**:
   - Duration changes are immediately applied to the document
   - Construction work categories within the document maintain their individual timelines
   - Risk factor categories may have their own date ranges that should align with the overall document duration

2. **Approval State Preservation**:
   - Duration modifications do not reset approval status
   - Existing approvals remain valid unless business rules dictate otherwise

3. **Construction Workflow Integration**:
   - Updated durations affect construction site scheduling
   - Multi-stakeholder coordination may be required for timeline changes

## Construction Site Management Context

### TongPlace-Specific Considerations

1. **Site Lifecycle Management**:
   - Duration modifications align risk assessments with actual construction phases
   - Critical for maintaining compliance with safety regulations
   - Enables dynamic adaptation to project timeline changes

2. **Multi-Stakeholder Coordination**:
   - TongPlace documents affect contractors and partner companies operating on-site
   - Duration changes may require notification to all involved parties
   - Maintains centralized control over site-wide safety documentation

3. **Regulatory Compliance**:
   - Construction sites must maintain current risk assessments for regulatory compliance
   - Duration modifications ensure documents remain valid throughout construction phases
   - Supports audit trails for safety management systems

### Construction Project Integration

1. **Project Timeline Alignment**:
   - Risk assessment durations should align with construction schedules
   - Enables proactive safety management throughout project phases
   - Supports just-in-time safety documentation updates

2. **Resource Planning**:
   - Duration changes inform resource allocation decisions
   - Affects safety equipment deployment timelines
   - Influences worker training and certification scheduling

## Implementation Notes

### Transaction Management
- Uses `executeOperationWithTransaction()` wrapper for database consistency
- Ensures atomic updates to prevent partial state changes
- Maintains data integrity across the MongoDB document update

### Service Layer Architecture
- `DocumentsService.modifyOperatingDuration()` handles the core business logic
- Centralized validation logic ensures consistent behavior across all duration modification endpoints
- Shared service method used by contractor, partner company, and TongPlace endpoints

### Error Handling
- Comprehensive validation before database operations
- Structured error responses with detailed error messages
- Graceful handling of document not found scenarios

## Related Endpoints

### Duration Modification Trilogy
1. **Contractor Level**: `PATCH /v1/documents/contractors/:contractorUUID/risk-assessments/:documentId/duration`
2. **Partner Company Level**: `PATCH /v1/documents/partner-companies/:partnerCompanyUUID/risk-assessments/:documentId/duration`
3. **Construction Site Level**: `PATCH /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/duration` *(This endpoint)*

### Related Document Operations
- Document creation: `POST /v1/documents/tong-places/:tongPlaceUUID/[assessment-type]`
- Document retrieval: `GET /v1/documents/all-risk-assessment-documents/:tongPlaceUUID`
- Document approval: `PATCH /v1/documents/tong-places/:tongPlaceUUID/risk-assessments/:documentId/approval-state`

## Security Considerations

### Access Control
- Multi-layered security with guard stack implementation
- Role-based authorization ensures only authorized site managers can modify durations
- Emergency status validation prevents modifications during safety incidents

### Data Validation
- Comprehensive input validation prevents invalid date ranges
- MongoDB ObjectId validation ensures document existence
- UUID validation for TongPlace identification

### Audit Trail
- Document updates include timestamp tracking
- User authentication provides accountability for modifications
- Version control through MongoDB document updates

## Performance Considerations

### Database Operations
- Single document update operation for optimal performance
- MongoDB session management for transaction integrity
- Efficient document lookup by ObjectId index

### Caching Strategy
- Consider implementing caching for frequently accessed TongPlace documents
- Cache invalidation required after duration modifications
- Balance between performance and data consistency

## Monitoring & Observability

### Key Metrics to Track
- Duration modification frequency by TongPlace
- Average time between creation and first duration modification
- Error rates for validation failures
- Response times for duration updates

### Logging Requirements
- Log all duration modification attempts with user context
- Track validation failures for system improvement
- Monitor emergency siren interactions that might block updates

## Future Enhancements

### Potential Improvements
1. **Bulk Duration Updates**: Support for modifying multiple documents simultaneously
2. **Timeline Validation**: Enhanced validation against construction project schedules
3. **Stakeholder Notifications**: Automatic notifications to affected contractors and partner companies
4. **Schedule Integration**: API integration with project management systems
5. **Audit History**: Complete change history tracking for compliance reporting

### Integration Opportunities
- Construction management system API integration
- Real-time notifications via WebSocket for stakeholder coordination
- Calendar system integration for project timeline management