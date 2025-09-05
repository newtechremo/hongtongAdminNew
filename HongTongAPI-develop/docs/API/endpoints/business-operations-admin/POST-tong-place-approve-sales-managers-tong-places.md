# TongPlace Approval - Sales Manager

## 1. Endpoint Overview
**Purpose**: Allows sales managers to approve or reject TongPlace (construction site) operations  
**Description**: This endpoint enables sales managers with proper authorization to create approval records for TongPlaces, providing sales team oversight in the TongPlace approval workflow with memo documentation capabilities.  
**Business Context**: Essential for TongPlace operational approval workflow, enabling sales team involvement in construction site approval processes.

## 2. HTTP Method & URL
```http
POST /v1/tong-place-approve/sales-managers/tong-places
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `HealthStatusCheckGuard` - System health validation
- `JWTSalesManagerGuard` - Sales manager role required

**Required Role**: Sales Manager  
**Token Type**: Sales Manager Access Token  

## 4. Request Parameters

### Headers
```typescript
{
  "Authorization": "Bearer {sales_manager_jwt_token}",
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
| `memo` | string | No | Sales manager memo for the approval decision | Max length defined by `TONG_PLACE_APPROVE_MEMO_MAX_LENGTH` |

## 5. Request/Response Examples

### Success Request Example
```http
POST /v1/tong-place-approve/sales-managers/tong-places
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isApproved": true,
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "memo": "Sales approval granted - client contract terms verified"
}
```

### Success Response Example (201 Created)
```json
{
  "approveData": {
    "id": "987654321",
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "singerUUID": "sales-manager-uuid-here",
    "isApproved": true,
    "memo": "Sales approval granted - client contract terms verified",
    "createdAt": "2025-01-15T11:45:00Z",
    "updatedAt": "2025-01-15T11:45:00Z"
  }
}
```

### Rejection Request Example
```http
POST /v1/tong-place-approve/sales-managers/tong-places
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "isApproved": false,
  "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
  "memo": "Sales rejection - pending contract amendments"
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
  "message": "Unauthorized - Invalid or expired sales manager token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Insufficient privileges for sales manager operations",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict - TongPlace already has an active sales approval record",
  "error": "Conflict"
}
```

## 6. Business Logic

### Sales Approval Process Flow
1. **Token Validation**: Extract sales manager user UUID from decoded JWT token
2. **Request Assembly**: Combine request body with signer UUID to create complete approval data
3. **Service Delegation**: Pass approval data to `TongPlaceApproveService.sign()` method
4. **Database Transaction**: Create sales approval record with approval status, memo, and sales manager metadata
5. **Response Formation**: Return structured approval data for client confirmation

### Key Business Rules
- Only sales managers can use this endpoint
- Sales approval is independent of administrative approval
- Each sales approval action creates a new record (history tracking)
- Memo field captures sales-specific approval reasoning
- Sales approval status affects TongPlace sales readiness
- System tracks both sales manager identity and approval timestamp

### State Transitions
- **Pending → Sales Approved**: `isApproved: true` 
- **Pending → Sales Rejected**: `isApproved: false`
- **Sales Approved → Sales Rejected**: `isApproved: false` (reversal)
- **Sales Rejected → Sales Approved**: `isApproved: true` (reinstatement)

### Sales-Specific Considerations
- Sales approval may focus on contract terms, client readiness, revenue projections
- Different approval criteria than administrative approvals
- May require coordination with back office approvals for full TongPlace activation

## 7. Error Handling

### Standard HTTP Error Codes
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid request data, malformed UUID, memo too long | Validate input data format |
| 401 | Missing/invalid/expired JWT token | Refresh sales manager authentication |
| 403 | User lacks sales manager privileges | Verify role assignments |
| 408 | Request timeout during processing | Retry request |
| 409 | Sales approval record conflict | Check existing approval status |
| 429 | Rate limiting exceeded | Implement request throttling |
| 500 | Internal server error | Check system health, logs |
| 503 | Service temporarily unavailable | Wait and retry |

### Error Response Structure
All error responses follow the standard NestJS error format with statusCode, message, and error fields.

## 8. Database Operations

### Primary Operations
- **CREATE**: New sales approval record in tong_place_approval table
- **SELECT**: Existing approval records for conflict checking
- **UPDATE**: TongPlace sales status based on approval decision

### Transaction Context
- Operations executed within database transaction for consistency
- Rollback occurs on any operation failure
- Foreign key constraints ensure data integrity

### Data Persistence
- Sales approval records are permanently stored for audit purposes
- Separate from administrative approval records
- Timestamps track sales approval workflow progression

## 9. Integration Points

### Internal Service Dependencies
- **TongPlaceApproveService**: Core approval business logic (shared with admin approvals)
- **JWT Token Service**: Sales manager authentication validation
- **Database Connection**: Transaction management via DataSource

### External System Impact
- **TongPlace Sales Status**: Approval affects site sales readiness
- **CRM Integration**: Sales approvals may sync with customer relationship management
- **Revenue Tracking**: Approved TongPlaces enter revenue pipeline

### Downstream Effects
- Sales-approved TongPlaces become available for client operations
- Sales-rejected TongPlaces require business development intervention
- Sales approval history affects future sales decisions and client relationships

## 10. Performance Considerations

### Response Time Expectations
- Target response time: < 500ms for approval creation
- Database query optimization for UUID lookups
- Minimal business logic processing required

### Scalability Factors
- Sales approval volume scales with business development activity
- Database indexing on tongPlaceUUID and approval timestamps
- Connection pooling for concurrent approval processing

### Caching Strategy
- No caching implemented (approval decisions are one-time events)
- Consider caching TongPlace sales metadata for validation
- Sales manager permission caching may improve authorization performance

## 11. Security & Compliance

### Data Security
- Sales manager JWT tokens contain sensitive role information
- TongPlace UUIDs may be considered business-sensitive data
- Approval memos may contain confidential sales information

### Audit Requirements
- All sales approval decisions logged with sales manager identity
- Approval timestamps for sales process compliance
- Memo content retained for sales audit trail purposes

### Compliance Considerations
- Sales approval workflows may be subject to business process audits
- Data retention policies apply to sales approval records
- Role-based access control enforces proper sales authorization hierarchy

### Security Best Practices
- JWT token validation prevents unauthorized access
- Input validation prevents injection attacks
- Rate limiting protects against approval flooding
- Health checks ensure system availability for critical sales approvals

## Related APIs
- `POST /v1/tong-place-approve/back-office/tong-places` - Administrative approval workflow
- `GET /v1/tong-places/{tongPlaceUUID}` - TongPlace details and status
- `GET /v1/sales-managers/approval-history` - Sales approval audit trail (if implemented)

## Notes
- This endpoint is part of the sales-side TongPlace approval workflow
- Sales approval decisions affect business development and client readiness
- Sales manager oversight ensures proper commercial viability assessment
- Consider implementing sales approval notification system for stakeholders
- May require coordination with administrative approvals for complete TongPlace activation