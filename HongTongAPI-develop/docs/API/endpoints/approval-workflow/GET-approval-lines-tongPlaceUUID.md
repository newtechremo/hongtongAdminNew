# GET /v1/approval-lines/:tongPlaceUUID

## Overview
Retrieve approval lines configured for a specific construction site (TongPlace). This API allows users to view existing approval workflows for different categories (risk assessment, TBM, safety education, etc.) within contractor organizations or partner companies. The API supports filtering by category and organization type to find specific approval line configurations.

## Endpoint Details
- **URL**: `/v1/approval-lines/{tongPlaceUUID}`
- **Method**: `GET`
- **Version**: `v1`
- **Content-Type**: `application/json`

## Authentication & Authorization

### Authentication
- **Type**: Bearer Token (JWT)
- **Header**: `Authorization: Bearer <token>`
- **Guards**: 
  - `HealthStatusCheckGuard` - System health verification
  - `JWTUserGuard` - JWT token validation
  - `EmergencySirenGuard` - Emergency state verification
  - `RoleGuard` - Role-based access control

### Authorization Roles
The API uses hierarchical role-based access control:

| Entity Type | Allowed Roles | Hierarchy Strength | Notes |
|-------------|---------------|-------------------|--------|
| **Contractor** | OWNER, CO_OWNER, MANAGER | 0 (Highest Priority) | Full viewing access |
| **Partner Company** | OWNER, CO_OWNER, MANAGER | 1 (Medium Priority) | Standard viewing access |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 2 (Lowest Priority) | Site-level access |

**Access Pattern**: Users must have appropriate roles in the target TongPlace to view approval lines.

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | Unique identifier of the construction site to retrieve approval lines for |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `category` | string (enum) | ❌ | - | Filter by approval line category |
| `contractorUUID` | string (UUID v4) | ⚠️ | - | Contractor organization filter (mutually exclusive with partnerCompanyUUID) |
| `partnerCompanyUUID` | string (UUID v4) | ⚠️ | - | Partner company organization filter (mutually exclusive with contractorUUID) |

**Important**: Either `contractorUUID` OR `partnerCompanyUUID` must be provided. Both cannot be specified simultaneously.

### Approval Categories (Optional Filter)
| Category | Description |
|----------|-------------|
| `RISK_ASSESSMENT` | 위험성 평가 (Risk Assessment) |
| `TBM` | TBM (Tool Box Meeting) |
| `SAFETY_EDUCATION` | 안전교육 (Safety Education) |
| `WORK_PLAN` | 작업계획서 (Work Plan) |
| `RISK_ASSESSMENT_MEETING_RECORD` | 위험성평가 회의록 (Risk Assessment Meeting Record) |

### Request Examples

#### Get All Contractor Approval Lines
```http
GET /v1/approval-lines/123e4567-e89b-12d3-a456-426614174000?contractorUUID=456e7890-e89b-12d3-a456-426614174001
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Get Risk Assessment Approval Lines for Partner Company
```http
GET /v1/approval-lines/123e4567-e89b-12d3-a456-426614174000?partnerCompanyUUID=789e0123-e89b-12d3-a456-426614174002&category=RISK_ASSESSMENT
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Response Specification

### Success Response (200 OK)
```json
[
  {
    "uuid": "abc12345-e89b-12d3-a456-426614174003",
    "category": "RISK_ASSESSMENT",
    "name": "Construction Safety Risk Assessment Line",
    "pinState": true,
    "tongPlace": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
    "partnerCompanyUUID": null,
    "approvalItemList": [
      {
        "uuid": "def45678-e89b-12d3-a456-426614174004",
        "sequenceNo": 1,
        "approvalItemPosition": "Safety Manager",
        "workersRepresentationStatus": false,
        "userUUID": "ghi78901-e89b-12d3-a456-426614174005",
        "approvalLineUUID": "abc12345-e89b-12d3-a456-426614174003",
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-01-15T09:00:00.000Z",
        "deletedAt": null
      },
      {
        "uuid": "jkl90123-e89b-12d3-a456-426614174006",
        "sequenceNo": 2,
        "approvalItemPosition": "Site Supervisor",
        "workersRepresentationStatus": true,
        "userUUID": "mno23456-e89b-12d3-a456-426614174007",
        "approvalLineUUID": "abc12345-e89b-12d3-a456-426614174003",
        "createdAt": "2024-01-15T09:00:00.000Z",
        "updatedAt": "2024-01-15T09:00:00.000Z",
        "deletedAt": null
      }
    ],
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T09:00:00.000Z",
    "deletedAt": null
  },
  {
    "uuid": "pqr56789-e89b-12d3-a456-426614174008",
    "category": "TBM",
    "name": "Daily Safety Meeting Approval",
    "pinState": false,
    "tongPlace": "123e4567-e89b-12d3-a456-426614174000",
    "contractorUUID": "456e7890-e89b-12d3-a456-426614174001",
    "partnerCompanyUUID": null,
    "approvalItemList": [
      {
        "uuid": "stu90123-e89b-12d3-a456-426614174009",
        "sequenceNo": 1,
        "approvalItemPosition": "Team Leader",
        "workersRepresentationStatus": false,
        "userUUID": "vwx34567-e89b-12d3-a456-426614174010",
        "approvalLineUUID": "pqr56789-e89b-12d3-a456-426614174008",
        "createdAt": "2024-01-16T10:30:00.000Z",
        "updatedAt": "2024-01-16T10:30:00.000Z",
        "deletedAt": null
      },
      {
        "uuid": "yza78901-e89b-12d3-a456-426614174011",
        "sequenceNo": 2,
        "approvalItemPosition": "Safety Officer",
        "workersRepresentationStatus": true,
        "userUUID": "bcd01234-e89b-12d3-a456-426614174012",
        "approvalLineUUID": "pqr56789-e89b-12d3-a456-426614174008",
        "createdAt": "2024-01-16T10:30:00.000Z",
        "updatedAt": "2024-01-16T10:30:00.000Z",
        "deletedAt": null
      }
    ],
    "createdAt": "2024-01-16T10:30:00.000Z",
    "updatedAt": "2024-01-16T10:30:00.000Z",
    "deletedAt": null
  }
]
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| Root | Array | List of approval lines matching the search criteria |
| `[].uuid` | string (UUID) | Unique identifier of the approval line |
| `[].category` | string (enum) | Approval workflow category |
| `[].name` | string | Human-readable name of the approval line |
| `[].pinState` | boolean | Whether this is the default (pinned) approval line for the category |
| `[].tongPlace` | string (UUID) | Reference to the construction site |
| `[].contractorUUID` | string (UUID)/null | Contractor organization reference |
| `[].partnerCompanyUUID` | string (UUID)/null | Partner company organization reference |
| `[].approvalItemList` | Array | List of approval items in sequence order |
| `[].approvalItemList[].uuid` | string (UUID) | Unique identifier of the approval item |
| `[].approvalItemList[].sequenceNo` | number | Approval sequence order (1, 2, 3...) |
| `[].approvalItemList[].approvalItemPosition` | string | Job title/position of the approver |
| `[].approvalItemList[].workersRepresentationStatus` | boolean | Whether this person represents workers |
| `[].approvalItemList[].userUUID` | string (UUID) | User responsible for this approval step |
| `[].approvalItemList[].approvalLineUUID` | string (UUID) | Parent approval line reference |
| Timestamp fields | string (ISO 8601) | Creation, update, and deletion timestamps |

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request. contractorUUID or partnerCompanyUUID is required.",
  "error": "Bad Request"
}
```

#### Common 400 Error Scenarios:
- **Missing Organization**: "contractorUUID or partnerCompanyUUID is required"
- **Invalid UUID Format**: Invalid UUID format for path or query parameters
- **Invalid Category**: Invalid approval line category value

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized. Invalid or expired token.",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden. Insufficient permissions to view approval lines.",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not Found. TongPlace or organization not found.",
  "error": "Not Found"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout. The request took too long to process.",
  "error": "Request Timeout"
}
```

### 410 Gone
```json
{
  "statusCode": 410,
  "message": "Gone. Resource no longer available.",
  "error": "Gone"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests. Rate limit exceeded.",
  "error": "Too Many Requests"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error. An unexpected error occurred.",
  "error": "Internal Server Error"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable.",
  "error": "Service Unavailable"
}
```

## Business Logic & Validation

### Organization Filter Validation
```typescript
if (!query.contractorUUID && !query.partnerCompanyUUID) {
  throw new BadRequestException({
    message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
  });
}
```

### Query Building Logic
1. **Base Query**: Searches approval lines for the specified TongPlace
2. **Organization Filter**: Applies contractor or partner company filter
3. **Category Filter**: Optionally filters by approval line category
4. **Ordering**: Results ordered by creation date and pin state (pinned lines first)

### Data Retrieval Scope
- **Active Records Only**: Excludes soft-deleted approval lines and approval items
- **Complete Approval Items**: Returns full approval item details including user references
- **Hierarchical Data**: Maintains parent-child relationship between approval lines and items
- **Sequence Ordering**: Approval items returned in sequence order for workflow processing

## Use Cases

### Primary Use Cases
1. **Workflow Discovery**: Finding existing approval workflows for specific construction processes
2. **Configuration Review**: Reviewing current approval line setups for compliance and optimization
3. **Workflow Selection**: Selecting appropriate approval lines for document processing
4. **Audit and Compliance**: Documenting approval workflows for regulatory compliance

### Workflow Integration
- **Document Approval**: Document systems use these approval lines for processing safety documents
- **Mobile Applications**: Construction workers view available approval workflows in mobile apps
- **Reporting Systems**: Management dashboards display approval line configurations
- **Integration Systems**: External systems integrate with approval workflow data

## Integration Notes

### Related APIs
- **POST /v1/approval-lines/:tongPlaceUUID** - Creates new approval lines
- **PATCH /v1/approval-lines/update-pin-state** - Modifies pin state of retrieved approval lines
- **DELETE /v1/approval-lines/contractors/:tongPlaceUUID/:approvalLineUUID** - Deletes contractor approval lines
- **DELETE /v1/approval-lines/partner-companies/:tongPlaceUUID/:approvalLineUUID** - Deletes partner company approval lines

### Database Operations
- **Primary Tables**: `ApprovalLine`, `ApprovalItem`
- **Reference Tables**: `TongPlace`, `Contractor`, `PartnerCompany`, `User`
- **Query Strategy**: Optimized joins with selective loading of approval items
- **Performance**: Indexed queries on TongPlace, organization, and category filters

### Service Layer Integration
```typescript
// Core service method
approvalLinesService.findTongPlaceApprovalLine(params, query)
```

## Rate Limiting
- **Standard Rate Limits Apply**: Subject to system-wide throttling mechanisms
- **Redis-based Storage**: Rate limiting state maintained in Redis for distributed scaling
- **Read-Optimized**: Optimized rate limits for read-heavy operations

## Monitoring & Logging
- **Query Analytics**: Tracks approval line access patterns and frequently viewed configurations
- **Performance Monitoring**: Monitors response times for approval line queries
- **Access Logging**: Logs all approval line access for audit purposes
- **Error Tracking**: Detailed error logging for failed queries

## Implementation Notes

### Query Optimization
- **Selective Loading**: Only loads required approval line data based on filters
- **Index Strategy**: Optimized database indexes on TongPlace, organization, and category combinations
- **Join Optimization**: Efficient joins between approval lines and approval items
- **Caching Strategy**: Results may be cached for frequently accessed approval lines

### Security Considerations
- **Data Isolation**: Ensures users can only view approval lines they have access to
- **Permission Validation**: Validates user permissions for the target TongPlace and organization
- **Input Sanitization**: All query parameters validated and sanitized
- **Access Logging**: Complete audit trail of approval line access

### Performance Optimization
- **Database Indexing**: Optimized indexes on search criteria (TongPlace + organization + category)
- **Query Efficiency**: Minimized N+1 query problems with proper eager loading
- **Memory Management**: Efficient memory usage for large approval line datasets
- **Connection Pooling**: Optimized database connection management

### Data Consistency
- **Real-time Data**: Returns current state of approval lines without caching delays
- **Referential Integrity**: Validates all approval line and approval item relationships
- **Soft Delete Awareness**: Properly handles soft-deleted records in results
- **Transaction Isolation**: Ensures consistent data during concurrent operations

### Error Handling Strategy
- **Graceful Degradation**: Handles missing TongPlaces or organizations without system errors
- **Parameter Validation**: Clear error messages for invalid or missing parameters
- **Resource Validation**: Appropriate error responses for missing resources
- **Monitoring Integration**: Automatic error reporting to monitoring systems

### Response Formatting
- **Hierarchical Structure**: Maintains proper parent-child relationships in response
- **Consistent Timestamps**: Standardized ISO 8601 timestamp formatting
- **Null Handling**: Proper handling of null values for optional fields
- **Array Ordering**: Consistent ordering of approval items by sequence number