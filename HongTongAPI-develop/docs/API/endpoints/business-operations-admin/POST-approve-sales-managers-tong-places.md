# POST /v1/approve/sales-managers/tong-places

## Overview

**CRITICAL BUSINESS ENDPOINT**: Sales manager approval for construction sites (TongPlaces) - an administrative endpoint that provides an alternative approval pathway to back-office admin approval.

This endpoint allows authorized sales managers to approve or reject TongPlace (construction site) registration requests, providing a distributed approval mechanism that operates at the sales management level within the organizational hierarchy.

### Route Information
- **Method**: POST
- **Route**: `/v1/approve/sales-managers/tong-places`  
- **Version**: v1
- **Controller**: `TongPlaceApproveController.signApproveDataBySalesManager()`
- **Service**: `TongPlaceApproveService.sign()`

## Authentication & Authorization

### Authentication Requirements
- **Guard**: `JWTSalesManagerGuard`
- **Token Type**: Bearer JWT access token
- **Header**: `authorization: Bearer {access_token}`

### Authorization Hierarchy
- **Role Required**: `SALES_MANAGER`
- **Admin Level**: Non-admin (`isAdmin: false`)
- **Admin Role**: `USER_TYPE.SALES_MANAGER`
- **Special Privileges**: Sales managers have special administrative permissions distinct from regular user roles

### Sales Manager vs Admin Authority

| Aspect | Sales Manager | Back-Office Admin |
|--------|---------------|-------------------|
| **Route** | `/v1/approve/sales-managers/tong-places` | `/v1/approve/back-office/tong-places` |
| **Guard** | `JWTSalesManagerGuard` | `JWTBackOfficeAdminGuard` |
| **User Type** | `USER_TYPE.SALES_MANAGER` | Admin user (`isAdmin: true`) |
| **Approval Scope** | Sales territory/regional approval | System-wide administrative approval |
| **Business Context** | Field-level approval authority | Centralized administrative control |

## Request Specification

### Headers
```typescript
{
  "authorization": "Bearer {jwt_access_token}",
  "content-type": "application/json"
}
```

### Request Body

**DTO**: `ApproveBodyDto`

```json
{
  "isApproved": boolean,
  "tongPlaceUUID": "uuid",
  "memo": "string" // Optional
}
```

#### Field Specifications

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `isApproved` | boolean | ✓ | - | Approval decision: `true` = approve, `false` = reject/cancel |
| `tongPlaceUUID` | string | ✓ | Valid UUIDv4 | UUID of construction site to approve/reject |
| `memo` | string | ✗ | Max length: `TONG_PLACE_APPROVE_MEMO_MAX_LENGTH` | Optional approval memo/notes |

### Business Logic Flow

1. **Authentication**: Validate sales manager JWT token
2. **Authorization**: Verify sales manager role and permissions  
3. **Signer Extraction**: Extract `signerUUID` from decoded JWT token
4. **DTO Construction**: Build complete `ApproveDto` with signer information
5. **Database Operation**: Create approval record via `TongPlaceApproveService.sign()`
6. **Response**: Return approval confirmation with created data

## Response Specification

### Success Response (201 Created)

**Type**: `TongPlaceApproveSignSuccessResponse`

```json
{
  "approveData": {
    "id": "string",
    "tongPlaceUUID": "uuid",
    "singerUUID": "uuid", // Note: Property name as defined in response DTO
    "isApproved": boolean,
    "memo": "string | null",
    "createdAt": "2024-01-01T12:00:00.000Z",
    "updatedAt": "2024-01-01T12:00:00.000Z"
  }
}
```

### Error Responses

| Status Code | Error Type | Description | Response Type |
|-------------|------------|-------------|---------------|
| 400 | Bad Request | Invalid request data, malformed UUIDs | `BadRequestResponse` |
| 401 | Unauthorized | Invalid/expired JWT token | `UnAuthorizationResponse` |
| 403 | Forbidden | Insufficient permissions, not sales manager | `ForbiddenRequestResponse` |
| 408 | Request Timeout | Operation timeout | Default timeout response |
| 409 | Conflict | Business rule violation, duplicate approval | `ConflictResponse` |
| 429 | Too Many Requests | Rate limiting exceeded | `TooManyRequestResponse` |
| 500 | Internal Server Error | Database/system error | `InternalServerRequestResponse` |
| 503 | Service Unavailable | Temporary service disruption | `ServiceUnavailableResponse` |

## Database Operations

### Entity: `TongPlaceApproveEntity`

The approval creates a new record in the `TongPlaceApproveEntity` table with:

- **Primary Key**: Auto-generated `id` (integer)
- **TongPlace Reference**: `tongPlaceUUID` (foreign key to TongPlace)
- **Approver Reference**: `signerUUID` (foreign key to User) 
- **Approval State**: `isApproved` boolean flag
- **Approval Context**: Optional `memo` text
- **Audit Trail**: `createdAt` and `updatedAt` timestamps

### Relationships
- **ManyToOne**: `TongPlace` entity (CASCADE delete)
- **ManyToOne**: `User` entity (signer/approver, CASCADE delete)

## Business Context & Use Cases

### When to Use Sales Manager Approval

1. **Regional Approval Authority**: Sales managers handle approvals for their territory/region
2. **Distributed Decision Making**: Reduce bottlenecks by distributing approval authority
3. **Field-Level Expertise**: Sales managers closer to construction sites make informed decisions
4. **Workflow Efficiency**: Faster approval cycles without central admin involvement

### When to Escalate to Admin Approval

1. **Policy Violations**: Complex cases requiring administrative oversight
2. **High-Value Projects**: Large construction sites exceeding sales manager authority
3. **Compliance Issues**: Regulatory compliance requiring admin-level approval
4. **System Overrides**: Cases requiring system-level administrative privileges

### Organizational Hierarchy

```
Back-Office Admin
    ↓ (System-wide authority)
Sales Manager  
    ↓ (Regional/territorial authority)
Construction Sites (TongPlaces)
```

## Integration Patterns

### Approval Workflow Integration

```typescript
// Sequential approval pattern
1. TongPlace registration request
2. Sales manager review → POST /v1/approve/sales-managers/tong-places
3. If approved: Site becomes active
4. If rejected: Rejection notification sent
5. If escalation needed: Route to admin approval
```

### Notification Integration

Sales manager approvals typically trigger:
- **FCM Notifications**: Real-time mobile alerts
- **Email Notifications**: Approval confirmation emails
- **Webhook Events**: Integration with external systems
- **Audit Logging**: Compliance and tracking records

## Security Considerations

### JWT Security
- **Token Validation**: Full JWT signature verification
- **Expiration Handling**: Proper token expiry management
- **Subject Verification**: Ensures `ACCESS_TOKEN` subject type
- **Issuer Validation**: Validates token issuer

### Authorization Security
- **Role Enforcement**: Strict sales manager role validation
- **Database Validation**: User existence and role verification in database
- **Session Management**: Proper session state management

### Data Validation
- **Input Sanitization**: All inputs validated via class-validator
- **UUID Validation**: UUIDv4 format enforcement
- **Business Rule Validation**: Approval logic validation

## Example Usage

### Approve Construction Site

```bash
curl -X POST "https://api.hongtong.com/v1/approve/sales-managers/tong-places" \
  -H "authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "content-type: application/json" \
  -d '{
    "isApproved": true,
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "memo": "Site meets all safety requirements and regional standards. Approved for operation."
  }'
```

### Reject Construction Site

```bash
curl -X POST "https://api.hongtong.com/v1/approve/sales-managers/tong-places" \
  -H "authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "content-type: application/json" \
  -d '{
    "isApproved": false,
    "tongPlaceUUID": "550e8400-e29b-41d4-a716-446655440000",
    "memo": "Site documentation incomplete. Safety certification required before approval."
  }'
```

## Performance Considerations

### Database Performance
- **Indexed Queries**: TongPlace and User UUID lookups are indexed
- **Transaction Management**: Uses database transactions for consistency
- **Connection Pooling**: Leverages TypeORM connection management

### Rate Limiting
- **Throttling**: `CommonThrottlerGuard` prevents abuse
- **Redis Storage**: Rate limiting data stored in Redis
- **Per-User Limits**: Individual sales manager rate limits

### Monitoring
- **Health Checks**: `HealthStatusCheckGuard` ensures system availability
- **Logging**: Comprehensive audit logging via `RemoLogger`
- **Error Tracking**: Structured error handling and reporting

## Related Endpoints

### Complementary Approval Endpoints
- **Admin Approval**: `POST /v1/approve/back-office/tong-places`
- **Approval History**: Likely accessible via TongPlace query endpoints
- **Approval Status**: Can be retrieved via TongPlace detail endpoints

### Related Management Endpoints
- **TongPlace Management**: `/v1/tong-places/*`
- **Sales Manager Management**: `/v1/back-office/admins/sales-managers/*`
- **User Management**: `/v1/users/*`

---

## Technical Implementation Notes

### DTO Transformation
The endpoint automatically transforms the request:
```typescript
const approveData = new ApproveDto({
  ...body,
  signerUUID, // Added from JWT token
});
```

### Service Integration
Uses the same service method as admin approval:
```typescript
const signResult = await this.tongPlaceApproveService.sign(approveData);
```

### Response Structure
Returns consistent response format:
```typescript
return { approveData: signResult };
```

This endpoint represents a critical business operation that enables distributed approval authority while maintaining proper authorization controls and audit trails in the construction site management system.