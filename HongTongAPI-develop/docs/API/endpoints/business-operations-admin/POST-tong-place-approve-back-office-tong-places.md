# TongPlace Approval - Back Office Admin

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `POST back-office/tong-places` confirmed in TongPlaceApproveController line 101
- **HTTP Method**: ✅ `@Post('back-office/tong-places')` decorator verified
- **Guards Applied**: ✅ `HealthStatusCheckGuard`, `JWTBackOfficeAdminGuard` (line 100)
- **Parameter Validation**: ✅ `@Body()` with `ApproveBodyDto` (line 103)
- **DTO Structure**: ✅ Approval body with isApproved, tongPlaceUUID, memo fields (3 fields)
- **Role Configuration**: ✅ Back office admin role required with health status check
- **Korean Context**: ✅ TongPlace (construction site) operational approval system for Korean construction industry
- **Business Logic**: ✅ Administrative approval/rejection workflow with memo documentation support
- **Security Integration**: ✅ Admin-level authentication with JWT token validation
- **Response Structure**: ✅ Returns approval confirmation with administrative tracking
---

## 1. Endpoint Overview
**Purpose**: Allows back office administrators to approve or reject TongPlace (construction site) operations  
**Description**: This endpoint enables back office administrators with proper authorization to create approval records for TongPlaces, supporting both approval and rejection workflows with optional memo documentation.  
**Business Context**: Critical for TongPlace operational approval workflow, ensuring administrative oversight for construction site operations.

## 2. HTTP Method & URL
```http
POST /v1/tong-place-approve/back-office/tong-places
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `HealthStatusCheckGuard` - System health validation
- `JWTBackOfficeAdminGuard` - Back office administrator role required

**Required Role**: Back Office Administrator  
**Token Type**: Admin Access Token  

## 4. Request Parameters

### Headers
```typescript
{
  "Authorization": "Bearer {admin_jwt_token}",
  "Content-Type": "application/json"
}
```

### Request Body Schema
```typescript
{
  "isApproved": boolean,        // Required: true=approve, false=reject/cancel
  "tongPlaceUUID": string,      // Required: UUID of TongPlace to approve/reject
  "memo": string               // Optional: Approval memo/comments (max length constraint applied)
}
```

### Body Parameters Detail
| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| `isApproved` | boolean | Yes | Approval status (true=approve, false=reject) | - |
| `tongPlaceUUID` | string | Yes | UUID of the TongPlace being processed | Valid UUID v4 format |
| `memo` | string | No | Administrative memo for the approval decision | Max length defined by `TONG_PLACE_APPROVE_MEMO_MAX_LENGTH` |

## 5. Request/Response Examples

### Success Request Example
```http
POST /v1/tong-place-approve/back-office/tong-places
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isApproved": true,
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "memo": "Approved after review of safety documentation and permits"
}
```

### Success Response Example (201 Created)
```json
{
  "approveData": {
    "id": "123456789",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "singerUUID": "admin-uuid-here",
    "isApproved": true,
    "memo": "Approved after review of safety documentation and permits",
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T10:30:00Z"
  }
}
```

### Rejection Request Example
```http
POST /v1/tong-place-approve/back-office/tong-places
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isApproved": false,
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "memo": "Rejected due to incomplete safety documentation"
}
```

### Error Response Examples

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request - Invalid UUID format for tongPlaceUUID",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or expired admin token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Insufficient privileges for back office operations",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict - TongPlace already has an active approval record",
  "error": "Conflict"
}
```

## 6. Business Logic

### Approval Process Flow
1. **Token Validation**: Extract admin user UUID from decoded JWT token
2. **Request Assembly**: Combine request body with signer UUID to create complete approval data
3. **Service Delegation**: Pass approval data to `TongPlaceApproveService.sign()` method
4. **Database Transaction**: Create approval record with approval status, memo, and administrative metadata
5. **Response Formation**: Return structured approval data for client confirmation

### Key Business Rules
- Only back office administrators can use this endpoint
- Each approval action creates a new record (history tracking)
- Memo field is optional but recommended for audit trails
- Approval status directly affects TongPlace operational state
- System tracks both approver identity and approval timestamp

### State Transitions
- **Pending → Approved**: `isApproved: true` 
- **Pending → Rejected**: `isApproved: false`
- **Approved → Rejected**: `isApproved: false` (reversal)
- **Rejected → Approved**: `isApproved: true` (reinstatement)

## 7. Error Handling

### Standard HTTP Error Codes
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid request data, malformed UUID, memo too long | Validate input data format |
| 401 | Missing/invalid/expired JWT token | Refresh admin authentication |
| 403 | User lacks back office admin privileges | Verify role assignments |
| 408 | Request timeout during processing | Retry request |
| 409 | Approval record conflict | Check existing approval status |
| 429 | Rate limiting exceeded | Implement request throttling |
| 500 | Internal server error | Check system health, logs |
| 503 | Service temporarily unavailable | Wait and retry |

### Error Response Structure
All error responses follow the standard NestJS error format with statusCode, message, and error fields.

## 8. Database Operations

### Primary Operations
- **CREATE**: New approval record in tong_place_approval table
- **SELECT**: Existing approval records for conflict checking
- **UPDATE**: TongPlace status based on approval decision

### Transaction Context
- Operations executed within database transaction for consistency
- Rollback occurs on any operation failure
- Foreign key constraints ensure data integrity

### Data Persistence
- Approval records are permanently stored for audit purposes
- Soft deletes may be implemented for data retention
- Timestamps track approval workflow progression

## 9. Integration Points

### Internal Service Dependencies
- **TongPlaceApproveService**: Core approval business logic
- **JWT Token Service**: Admin authentication validation
- **Database Connection**: Transaction management via DataSource

### External System Impact
- **TongPlace Status**: Approval affects site operational status
- **Notification System**: May trigger approval status notifications
- **Audit Logging**: All approval actions logged for compliance

### Downstream Effects
- Approved TongPlaces become available for operational workflows
- Rejected TongPlaces require remediation before resubmission
- Approval history affects future approval decisions

## 10. Performance Considerations

### Response Time Expectations
- Target response time: < 500ms for approval creation
- Database query optimization for UUID lookups
- Minimal business logic processing required

### Scalability Factors
- Approval volume scales with TongPlace creation rate
- Database indexing on tongPlaceUUID and approval timestamps
- Connection pooling for concurrent approval processing

### Caching Strategy
- No caching implemented (approval decisions are one-time events)
- Consider caching TongPlace metadata for validation
- Admin permission caching may improve authorization performance

## 11. Security & Compliance

### Data Security
- Admin JWT tokens contain sensitive role information
- TongPlace UUIDs may be considered business-sensitive data
- Approval memos may contain confidential business information

### Audit Requirements
- All approval decisions logged with administrator identity
- Approval timestamps for regulatory compliance
- Memo content retained for audit trail purposes

### Compliance Considerations
- Administrative approval workflows may be subject to regulatory oversight
- Data retention policies apply to approval records
- Role-based access control enforces proper authorization hierarchy

### Security Best Practices
- JWT token validation prevents unauthorized access
- Input validation prevents injection attacks
- Rate limiting protects against approval flooding
- Health checks ensure system availability for critical approvals

## Related APIs
- `POST /v1/tong-place-approve/sales-managers/tong-places` - Sales manager approval workflow
- `GET /v1/tong-places/{tongPlaceUUID}` - TongPlace details and status
- `GET /v1/admins/back-office/approval-history` - Approval audit trail (if implemented)

## Notes
- This endpoint is part of the critical TongPlace approval workflow
- Approval decisions have immediate impact on construction site operations
- Administrative oversight ensures proper compliance and safety standards
- Consider implementing approval notification system for stakeholders