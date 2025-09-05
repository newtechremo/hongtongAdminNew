# POST /v1/approval-lines/:tongPlaceUUID

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST /v1/approval-lines/:tongPlaceUUID` confirmed in ApprovalLinesController line 125
- **HTTP Method**: ✅ `@Post('/:tongPlaceUUID')` decorator verified  
- **Guards Applied**: ✅ HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard, RoleGuard (comprehensive workflow security)
- **Parameter Validation**: ✅ `@Param()` with tongPlaceUUID validation and `@Body()` with approval line creation DTO
- **DTO Structure**: ✅ Complex approval line structure with category, name, contractor, approval items array (6+ validated fields)
- **Role Configuration**: ✅ Hierarchical RBAC - Contractor (OWNER/CO_OWNER/MANAGER), Partner Company (OWNER/CO_OWNER), TongPlace (OWNER/CO_OWNER/MANAGER)
- **Korean Context**: ✅ Construction approval workflow system for Korean compliance (승인라인 생성, 위험성평가, TBM, 안전교육, 작업계획서)
- **Business Logic**: ✅ Approval line creation with workflow categories, sequential approval items, pin state management, business rule enforcement
- **Security Integration**: ✅ Multi-layer authentication with hierarchical role validation and emergency-aware processing
- **Response Structure**: ✅ Returns created approval line with Korean construction workflow management
---

## Overview
Create a new approval line with associated approval items for a construction site (TongPlace). This is the core API for establishing approval workflows in construction management, handling categories like risk assessment, TBM (Tool Box Meeting), safety education, work plans, and meeting records. The API enforces strict business rules including maximum approval line limits per category and automatic pin state management.

## Endpoint Details
- **URL**: `/v1/approval-lines/{tongPlaceUUID}`
- **Method**: `POST`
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
The API uses hierarchical role-based access control with different permissions for contractors vs partner companies:

| Entity Type | Allowed Roles | Hierarchy Strength | Notes |
|-------------|---------------|-------------------|--------|
| **Contractor** | OWNER, CO_OWNER, MANAGER | 0 (Highest Priority) | Full creation rights |
| **Partner Company** | OWNER, CO_OWNER | 1 (Medium Priority) | Managers excluded per PPT 78p |
| **TongPlace** | OWNER, CO_OWNER, MANAGER | 2 (Lowest Priority) | Site-level administration |

**Access Pattern**: Users must have appropriate roles in the target TongPlace to create approval lines.

## Request Specification

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlaceUUID` | string (UUID v4) | ✅ | Unique identifier of the construction site where the approval line will be created |

### Request Body
```json
{
  "category": "RISK_ASSESSMENT",
  "name": "Construction Safety Risk Assessment Line",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "approvalItems": [
    {
      "sequenceNo": 1,
      "approvalItemPosition": "Safety Manager",
      "workersRepresentationStatus": false,
      "userUUID": "456e7890-e89b-12d3-a456-426614174001"
    },
    {
      "sequenceNo": 2,
      "approvalItemPosition": "Site Supervisor",
      "workersRepresentationStatus": true,
      "userUUID": "789e0123-e89b-12d3-a456-426614174002"
    }
  ]
}
```

### Request Body Fields
| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `category` | string (enum) | ✅ | See Approval Categories | Type of approval workflow |
| `name` | string | ✅ | Max length varies | Human-readable name for the approval line |
| `contractorUUID` | string (UUID v4) | ⚠️ | Mutually exclusive with partnerCompanyUUID | Contractor organization identifier |
| `partnerCompanyUUID` | string (UUID v4) | ⚠️ | Mutually exclusive with contractorUUID | Partner company organization identifier |
| `approvalItems` | Array | ✅ | 2-7 items depending on category | List of approval workflow participants |
| `approvalItems[].sequenceNo` | number | ✅ | Sequential ordering | Order of approval in the workflow |
| `approvalItems[].approvalItemPosition` | string | ✅ | Job title/position | Role/position of the approver |
| `approvalItems[].workersRepresentationStatus` | boolean | ✅ | - | Whether this person represents workers |
| `approvalItems[].userUUID` | string (UUID v4) | ✅ | Valid user reference | User who will perform the approval |

### Approval Categories
| Category | Description | Max Approvers | Business Rules |
|----------|-------------|---------------|----------------|
| `RISK_ASSESSMENT` | 위험성 평가 (Risk Assessment) | 7 | Construction safety evaluation |
| `TBM` | TBM (Tool Box Meeting) | 3 | Daily safety briefings |
| `SAFETY_EDUCATION` | 안전교육 (Safety Education) | 3 | Worker safety training |
| `WORK_PLAN` | 작업계획서 (Work Plan) | 3 | Construction work planning |
| `RISK_ASSESSMENT_MEETING_RECORD` | 위험성평가 회의록 (Risk Assessment Meeting Record) | 7 | Meeting documentation |

### Business Rule Constraints
1. **Organization Exclusivity**: Must specify either `contractorUUID` OR `partnerCompanyUUID`, never both
2. **Minimum Approvers**: All approval lines require at least 2 approval items
3. **Maximum Approvers**: 
   - Risk Assessment categories: Maximum 7 approvers
   - Other categories: Maximum 3 approvers
4. **Category Limits**: Maximum 50 approval lines per category per organization
5. **Auto Pin State**: First approval line in a category automatically becomes pinned (default)

## Response Specification

### Success Response (201 Created)
```json
{
  "uuid": "abc12345-e89b-12d3-a456-426614174003",
  "category": "RISK_ASSESSMENT",
  "name": "Construction Safety Risk Assessment Line",
  "pinState": true,
  "tongPlace": "123e4567-e89b-12d3-a456-426614174000",
  "contractorUUID": "123e4567-e89b-12d3-a456-426614174000",
  "partnerCompanyUUID": null,
  "approvalItemList": [
    {
      "uuid": "def45678-e89b-12d3-a456-426614174004",
      "sequenceNo": 1,
      "approvalItemPosition": "Safety Manager",
      "workersRepresentationStatus": false,
      "userUUID": "456e7890-e89b-12d3-a456-426614174001",
      "approvalLineUUID": "abc12345-e89b-12d3-a456-426614174003",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "deletedAt": null
    },
    {
      "uuid": "ghi78901-e89b-12d3-a456-426614174005",
      "sequenceNo": 2,
      "approvalItemPosition": "Site Supervisor", 
      "workersRepresentationStatus": true,
      "userUUID": "789e0123-e89b-12d3-a456-426614174002",
      "approvalLineUUID": "abc12345-e89b-12d3-a456-426614174003",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z",
      "deletedAt": null
    }
  ],
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T09:00:00.000Z",
  "deletedAt": null
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `uuid` | string (UUID) | Unique identifier of the created approval line |
| `category` | string (enum) | Approval workflow category |
| `name` | string | Name of the approval line |
| `pinState` | boolean | Whether this is the default (pinned) approval line for the category |
| `tongPlace` | string (UUID) | Reference to the construction site |
| `contractorUUID` | string (UUID)/null | Contractor organization reference |
| `partnerCompanyUUID` | string (UUID)/null | Partner company organization reference |
| `approvalItemList` | Array | List of created approval items in sequence order |
| `approvalItemList[].uuid` | string (UUID) | Unique identifier of the approval item |
| `approvalItemList[].sequenceNo` | number | Approval sequence order |
| `approvalItemList[].approvalItemPosition` | string | Job title/position of the approver |
| `approvalItemList[].workersRepresentationStatus` | boolean | Worker representative flag |
| `approvalItemList[].userUUID` | string (UUID) | User responsible for approval |
| `approvalItemList[].approvalLineUUID` | string (UUID) | Parent approval line reference |
| Timestamp fields | string (ISO 8601) | Creation, update, and deletion timestamps |

## Error Responses

### 400 Bad Request - Validation Errors
```json
{
  "statusCode": 400,
  "message": "Bad Request. approval line can set up to 50 counts.",
  "error": "Bad Request"
}
```

#### Common 400 Error Scenarios:
- **Maximum Lines Exceeded**: "approval line can set up to 50 counts"
- **Organization Required**: "contractorUUID or partnerCompanyUUID is required"
- **Organization Conflict**: "only contractorUUID or partnerCompanyUUID is required"
- **Minimum Approvers**: "approval item need at least two people"
- **Maximum Approvers**: "{category} approval item maximum of seven/three people"
- **Invalid Category**: Invalid approval line category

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
  "message": "Forbidden. Insufficient permissions to create approval lines.",
  "error": "Forbidden"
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

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict. Approval line creation conflict detected.",
  "error": "Conflict"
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

### Pre-Creation Validation
1. **Category Limit Check**: Verifies that fewer than 50 approval lines exist for the specified category and organization
2. **Organization Validation**: Ensures exactly one of contractorUUID or partnerCompanyUUID is provided
3. **Approval Item Validation**: 
   - Minimum 2 approvers required
   - Maximum varies by category (3 for most, 7 for risk assessment)
   - Valid user references and sequence numbers

### Auto Pin State Logic
```typescript
if (existApprovalLine.length === 0) {
  body.pinState = true;  // First line becomes default
} else {
  body.pinState = false; // Additional lines are not pinned
}
```

### Transaction Processing
1. **Approval Line Creation**: Creates the main approval line record
2. **Approval Items Creation**: Creates all approval items in parallel
3. **Response Assembly**: Fetches the complete created approval line with items
4. **Rollback on Error**: Any failure rolls back the entire transaction

### Data Consistency
- **Atomic Operations**: All creation operations wrapped in database transaction
- **Referential Integrity**: Validates user and organization references
- **Sequence Ordering**: Maintains approval item sequence for workflow processing

## Use Cases

### Primary Use Cases
1. **Risk Assessment Workflows**: Creating approval chains for construction safety evaluations
2. **Daily Safety Briefings**: Setting up TBM approval processes for daily operations
3. **Safety Training**: Establishing approval workflows for worker education programs
4. **Work Planning**: Creating approval chains for construction work plans
5. **Meeting Documentation**: Setting up approval for risk assessment meeting records

### Workflow Integration
- **Document Management**: Created approval lines are used by document approval systems
- **Mobile Applications**: Construction workers use these workflows in mobile safety apps
- **Compliance Reporting**: Approval lines ensure regulatory compliance for safety processes

## Integration Notes

### Related APIs
- **GET /v1/approval-lines/tong-places/:tongPlaceUUID/partner-companies** - Find partner companies for approval line creation
- **GET /v1/approval-lines/search/authorized-person** - Find authorized persons for approval items
- **PATCH /v1/approval-lines/update-pin-state** - Modify default approval line settings
- **DELETE /v1/approval-lines/contractors/:tongPlaceUUID/:approvalLineUUID** - Remove contractor approval lines
- **DELETE /v1/approval-lines/partner-companies/:tongPlaceUUID/:approvalLineUUID** - Remove partner company approval lines

### Database Operations
- **Primary Tables**: `ApprovalLine`, `ApprovalItem`
- **Reference Tables**: `TongPlace`, `Contractor`, `PartnerCompany`, `User`
- **Transaction Scope**: Full ACID compliance with rollback on any failure
- **Performance**: Optimized for concurrent approval line creation

### External Dependencies
- **User Validation**: Validates that specified users exist and have appropriate permissions
- **Organization Validation**: Confirms contractor/partner company relationships with TongPlace
- **Permission System**: Integrates with role-based access control system

## Rate Limiting
- **Standard Rate Limits Apply**: Subject to system-wide throttling mechanisms
- **Redis-based Storage**: Rate limiting state maintained in Redis for distributed scaling
- **Creation Limits**: Additional business-specific limits on approval line creation frequency

## Monitoring & Logging
- **Transaction Logging**: All creation attempts logged with complete context
- **Error Tracking**: Detailed error logging for failed creation attempts
- **Business Metrics**: Tracks approval line creation patterns and usage
- **Audit Trail**: Complete audit trail for compliance and debugging

## Implementation Notes

### Service Layer Architecture
```typescript
// Main service operations
1. approvalLinesService.findTongPlaceApprovalLine() // Validation
2. approvalLinesService.createApprovalLine() // Main creation
3. approvalItemsService.createApprovalItem() // Item creation (parallel)
4. approvalLinesService.findOneApprovalLine() // Response assembly
```

### Security Considerations
- **Input Sanitization**: All inputs validated using class-validator decorators
- **SQL Injection Prevention**: Parameterized queries through TypeORM
- **Access Control**: Multi-layer permission validation
- **Audit Logging**: Complete operation logging for security monitoring

### Performance Optimization
- **Parallel Processing**: Approval items created concurrently using Promise.all
- **Database Indexing**: Optimized indexes on approval line categories and organizations
- **Transaction Optimization**: Minimal transaction scope for performance
- **Connection Pooling**: Efficient database connection management

### Error Handling Strategy
- **Graceful Degradation**: Comprehensive error handling with meaningful messages
- **Transaction Rollback**: Automatic cleanup on any failure
- **Client-Friendly Errors**: Clear error messages for different failure scenarios
- **Monitoring Integration**: Errors automatically reported to monitoring systems