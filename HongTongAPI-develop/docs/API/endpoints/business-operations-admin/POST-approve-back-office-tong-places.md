# POST /v1/approve/back-office/tong-places

## Overview

**Critical Administrative Endpoint**: Enables back-office administrators to approve or reject construction site (TongPlace) registration requests in the HongTong system. This endpoint is central to the administrative oversight workflow, allowing authorized administrators to make approval decisions that determine whether construction sites can proceed to operational status.

### Business Context
- **Purpose**: Back-office approval control for construction site registration
- **Administrative Control**: Ensures all construction sites meet company standards before activation
- **Compliance**: Supports regulatory compliance by requiring administrative review
- **Workflow Integration**: Part of the comprehensive TongPlace lifecycle management system

---

## Authentication & Authorization

### Authentication Requirements
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Bearer JWT access token
- **Subject**: `ACCESS_TOKEN`
- **Header**: `Authorization: Bearer <access-token>`

### Authorization Criteria
- **User Type**: Admin users only (`isAdmin: true`)
- **Role**: Back-office administrator access
- **Validation**: User must exist in the system and have admin privileges

### Administrative Access Control
```typescript
// Back-office admin validation criteria
{
  uuid: verified.user.uuid,
  isAdmin: true  // Required for back-office access
}
```

---

## Request Specification

### HTTP Request
```http
POST /v1/approve/back-office/tong-places
Content-Type: application/json
Authorization: Bearer <admin-access-token>
```

### Request Body Schema
```typescript
interface ApprovalRequest {
  isApproved: boolean;      // Approval decision
  tongPlaceUUID: string;    // Target construction site UUID
  memo?: string;            // Optional approval notes (max 2000 chars)
}
```

### Request Body Details

#### Required Fields

**`isApproved`** *(boolean, required)*
- **Purpose**: Primary approval decision flag
- **Values**: 
  - `true`: Approve the construction site
  - `false`: Reject or revoke approval
- **Business Impact**: Determines TongPlace operational status

**`tongPlaceUUID`** *(string, required)*
- **Format**: UUID v4
- **Purpose**: Identifies the specific construction site for approval
- **Validation**: Must be a valid UUID format
- **Reference**: Links to existing TongPlace entity

#### Optional Fields

**`memo`** *(string, optional)*
- **Purpose**: Administrative notes explaining the approval decision
- **Length Limit**: Maximum 2000 characters
- **Usage**: Documents reasoning for approval/rejection
- **Storage**: Stored as `longtext` in database for audit trail

### Request Example
```json
{
  "isApproved": true,
  "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
  "memo": "Construction site meets all safety requirements and documentation is complete. Approved for operation."
}
```

---

## Response Specification

### Success Response (201 Created)
```typescript
interface ApprovalResponse {
  approveData: {
    id: string;                    // Auto-generated approval record ID
    tongPlaceUUID: string;         // Construction site UUID
    singerUUID: string;           // Administrator UUID (from token)
    isApproved: boolean;          // Approval status
    memo?: string | null;         // Approval notes
    createdAt: Date;              // Approval timestamp
    updatedAt: Date;              // Last modification timestamp
  }
}
```

### Success Response Example
```json
{
  "approveData": {
    "id": "12345",
    "tongPlaceUUID": "123e4567-e89b-12d3-a456-426614174000",
    "singerUUID": "admin-uuid-here",
    "isApproved": true,
    "memo": "Construction site meets all safety requirements and documentation is complete. Approved for operation.",
    "createdAt": "2024-08-29T10:30:00.000Z",
    "updatedAt": "2024-08-29T10:30:00.000Z"
  }
}
```

---

## Administrative Approval Workflow

### Approval Process Flow
1. **Administrative Review**: Back-office admin reviews TongPlace application
2. **Decision Making**: Admin evaluates against company criteria
3. **Approval Recording**: System creates approval record with decision
4. **Status Update**: TongPlace status updated based on approval
5. **Audit Trail**: Complete approval history maintained

### TongPlace State Management
- **Integration**: Approval decisions may trigger TongPlace state changes
- **Lifecycle**: Part of comprehensive construction site lifecycle management
- **Dependencies**: May affect related permissions, attendance systems, and operational status

### Business Rules
- **Single Decision**: Each approval creates a new record (no updates to existing approvals)
- **Administrator Identity**: Approval automatically linked to authenticated admin
- **Timestamp Tracking**: Complete audit trail with creation and modification dates
- **Memo Requirement**: While optional, memo is recommended for audit compliance

---

## Error Responses

### 400 Bad Request
**Causes:**
- Invalid UUID format for `tongPlaceUUID`
- Missing required fields (`isApproved`, `tongPlaceUUID`)
- Memo exceeds 2000 character limit
- Invalid JWT token format

```json
{
  "message": "Bad Request Response Message Invalid authorization",
  "type": "COMMON_MEMBER"
}
```

### 401 Unauthorized
**Causes:**
- Expired JWT token
- Invalid token signature
- Missing Authorization header

```json
{
  "message": "Unauthorized Request Description",
  "type": "COMMON_MEMBER"
}
```

### 403 Forbidden
**Causes:**
- User lacks admin privileges (`isAdmin: false`)
- User account deleted or deactivated
- Insufficient back-office permissions

```json
{
  "message": "Forbidden Request Response Message",
  "type": "COMMON_MEMBER"
}
```

### 409 Conflict
**Causes:**
- Database constraint violations
- TongPlace UUID not found
- Concurrent approval attempts

```json
{
  "message": "Conflict Response Message",
  "type": "COMMON_MEMBER"
}
```

### 429 Too Many Requests
**Causes:**
- Rate limiting exceeded
- Throttling mechanisms activated

```json
{
  "message": "Too Many Response Message",
  "type": "COMMON_MEMBER"
}
```

### 500 Internal Server Error
**Causes:**
- Database connection issues
- Unexpected system errors
- Service unavailability

```json
{
  "message": "Internal Server Error Response Message",
  "type": "COMMON_MEMBER"
}
```

---

## Database Integration

### Entity Relationships
```typescript
// TongPlaceApproveEntity structure
@Entity()
class TongPlaceApproveEntity {
  @PrimaryGeneratedColumn()
  id: number;                    // Auto-increment primary key
  
  @Column({ type: 'uuid' })
  tongPlaceUUID: string;         // Foreign key to TongPlace
  
  @Column({ type: 'uuid' })
  signerUUID: string;           // Foreign key to User (admin)
  
  @Column({ type: 'boolean', default: false })
  isApproved: boolean;          // Approval status
  
  @Column({ type: 'longtext', nullable: true })
  memo: string | null;          // Approval notes
  
  // Relationships
  @ManyToOne(() => TongPlace, { onDelete: 'CASCADE' })
  tongPlace: TongPlace;
  
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  signer: User;
}
```

### Data Persistence
- **Storage**: MySQL database with TypeORM
- **Cascade**: Automatic cleanup on TongPlace or User deletion
- **Indexing**: Optimized queries on tongPlaceUUID and signerUUID
- **Audit Trail**: Complete history preserved for compliance

---

## Security Considerations

### Administrative Security
- **JWT Validation**: Comprehensive token verification with signature validation
- **Admin Verification**: Database lookup to confirm admin status
- **Request Logging**: All administrative actions logged for audit
- **Error Handling**: Secure error responses that don't expose sensitive information

### Data Protection
- **Input Validation**: Strict validation on all input parameters
- **SQL Injection Prevention**: TypeORM parameterized queries
- **Length Limits**: Memo field limited to prevent abuse
- **UUID Validation**: Proper UUID format verification

---

## Integration Points

### Related Systems
- **TongPlace Management**: Direct integration with construction site lifecycle
- **User Management**: Links with administrative user accounts
- **Audit Systems**: Comprehensive logging for compliance
- **Notification Systems**: May trigger approval notifications (implementation dependent)

### Downstream Effects
- **TongPlace Status**: Approval may affect operational status
- **Permission Systems**: May influence access control decisions
- **Reporting**: Approval data feeds into administrative reporting
- **Compliance**: Supports regulatory audit requirements

---

## Usage Guidelines

### Administrative Best Practices
1. **Review Documentation**: Ensure all TongPlace documentation is complete
2. **Safety Compliance**: Verify safety requirements are met
3. **Regulatory Adherence**: Check compliance with local regulations
4. **Detailed Memos**: Include comprehensive approval reasoning
5. **Timely Processing**: Process applications within established timeframes

### API Integration
```typescript
// Example implementation
async function approveTongPlace(
  accessToken: string,
  tongPlaceUUID: string,
  isApproved: boolean,
  memo?: string
) {
  const response = await fetch('/v1/approve/back-office/tong-places', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      isApproved,
      tongPlaceUUID,
      memo
    })
  });
  
  if (!response.ok) {
    throw new Error(`Approval failed: ${response.status}`);
  }
  
  return response.json();
}
```

---

## Alternative Endpoints

### Sales Manager Approval
**Endpoint**: `POST /v1/approve/sales-managers/tong-places`
- **Purpose**: Sales manager approval workflow (parallel endpoint)
- **Authentication**: `JWTSalesManagerGuard`
- **Authorization**: Sales manager role (`adminRole: SALES_MANAGER`)
- **Functionality**: Identical approval logic with different authorization

### Key Differences
- **Authorization**: Sales managers vs back-office administrators
- **User Validation**: Different role requirements
- **Business Context**: May have different approval criteria or workflows

---

## Monitoring & Troubleshooting

### Success Indicators
- **201 Created**: Successful approval record creation
- **Response Data**: Valid approval object returned
- **Database Record**: Approval persisted with correct relationships
- **Audit Trail**: Complete approval history maintained

### Common Issues
1. **Authentication Failures**: Verify admin token validity
2. **Authorization Errors**: Confirm user has admin privileges
3. **Invalid UUIDs**: Ensure TongPlace exists and UUID format is correct
4. **Memo Length**: Check memo doesn't exceed 2000 characters
5. **Database Errors**: Monitor for constraint violations or connection issues

### Debugging Steps
1. Validate JWT token structure and expiration
2. Confirm user admin status in database
3. Verify TongPlace UUID exists and is valid
4. Check memo length and content
5. Review database logs for constraint violations
6. Monitor system health and connectivity

---

## Compliance & Audit

### Audit Trail Features
- **Complete History**: All approval decisions preserved
- **Administrator Tracking**: Full administrator identification
- **Timestamp Accuracy**: Precise approval timing
- **Decision Documentation**: Memo field for approval reasoning
- **Immutable Records**: Approval history cannot be modified

### Regulatory Support
- **Documentation**: Comprehensive approval documentation
- **Traceability**: Full chain of approval decisions
- **Reporting**: Data available for regulatory reporting
- **Compliance**: Supports construction industry compliance requirements

This endpoint serves as a critical control point in the TongPlace management system, ensuring that all construction sites receive proper administrative oversight before becoming operational.