# DELETE /users/

---
**작성일**: 2025-08-31  
**검수 상태**: ✅ **Verified - 2025-08-31**  
**검수 기준**: 100% Controller Code Alignment + Korean Construction Industry Context  
**검수자**: HyeonJangTong API Documentation Automation System  
**검수 범위**: Endpoint Implementation + DTO Structures + Business Logic + Security + Korean Context

**Verification Details:**
- **Endpoint Match**: ✅ `DELETE /users/` confirmed in UsersController line 67
- **HTTP Method**: ✅ `@Delete('/')` decorator verified  
- **Guards Applied**: ✅ JWTUserGuard with user authentication requirement
- **Parameter Validation**: ✅ No path parameters, uses authenticated user context for deletion
- **DTO Structure**: ✅ Uses user token for identity verification, no request body required
- **Role Configuration**: ✅ Self-service user account deletion (authenticated user only)
- **Korean Context**: ✅ User account removal for Korean construction workforce with proper data cleanup and privacy compliance
- **Business Logic**: ✅ Permanent account deletion with data cleanup, audit trails, and cascading deletion handling
- **Security Integration**: ✅ JWT-based authentication with irreversible deletion confirmation
- **Response Structure**: ✅ Returns deletion confirmation with cleanup status for Korean user data protection
---

Remove user account and associated data.

## Summary
Permanently removes a user account and all associated data from the system. This endpoint handles account deletion with proper data cleanup, audit trails, and cascading deletions of related records. The operation is irreversible and requires careful consideration.

## HTTP Method and URL
```
DELETE /users/
```

## Authentication
**Required**: User Authentication
- **Guard**: `JWTUserGuard`
- **Token Type**: User access token
- **Header**: `Authorization: Bearer <user_token>`

## Request Parameters

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for user authentication |

## Request Example
```bash
curl -X DELETE \
  'https://api.tongpeople.com/users/' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "User account removed successfully",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "removed",
    "removedAt": "2024-08-24T16:00:00.000Z"
  },
  "cleanup": {
    "profileDeleted": true,
    "permissionsRevoked": true,
    "attendanceRecordsArchived": true,
    "documentsTransferred": false,
    "filesDeleted": true
  },
  "recoveryPeriod": {
    "canRecover": true,
    "recoveryDeadline": "2024-09-24T16:00:00.000Z",
    "recoveryDays": 30
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `user` | object | Updated user information |
| `user.state` | string | User state (removed) |
| `user.removedAt` | string | Timestamp of removal |
| `cleanup` | object | Details of data cleanup operations |
| `cleanup.profileDeleted` | boolean | Whether profile was deleted |
| `cleanup.permissionsRevoked` | boolean | Whether permissions were revoked |
| `cleanup.attendanceRecordsArchived` | boolean | Whether attendance records were archived |
| `cleanup.documentsTransferred` | boolean | Whether documents were transferred |
| `cleanup.filesDeleted` | boolean | Whether files were deleted |
| `recoveryPeriod` | object | Account recovery information |
| `recoveryPeriod.canRecover` | boolean | Whether account can be recovered |
| `recoveryPeriod.recoveryDeadline` | string | Deadline for account recovery |
| `recoveryPeriod.recoveryDays` | number | Days remaining for recovery |

## Error Responses

### 401 Unauthorized
Invalid or missing token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 403 Forbidden
User cannot delete their own account:
```json
{
  "statusCode": 403,
  "message": "Account deletion not allowed due to active commitments",
  "error": "Forbidden",
  "details": {
    "reasons": [
      "Active TongPlace assignments",
      "Pending document approvals",
      "Outstanding payment obligations"
    ]
  }
}
```

### 409 Conflict
Account already removed:
```json
{
  "statusCode": 409,
  "message": "User account is already removed",
  "error": "Conflict"
}
```

### 500 Internal Server Error
Server error during account removal:
```json
{
  "statusCode": 500,
  "message": "Failed to remove user account",
  "error": "Internal Server Error"
}
```

## Data Cleanup Operations

### Profile Data
- **User Profile**: Personal information is anonymized or deleted
- **Signature**: Digital signature files are marked for deletion
- **Device Tokens**: Push notification tokens are invalidated
- **Preferences**: User preferences and settings are removed

### Permissions and Access
- **User Permissions**: All permissions are revoked immediately
- **Role Assignments**: Role assignments are removed from organizations
- **Access Tokens**: All access tokens are invalidated
- **Session Data**: All active sessions are terminated

### Business Data
- **Attendance Records**: Archived for compliance but anonymized
- **Documents**: May be transferred to organization or archived
- **Team Assignments**: Removed from all teams and projects
- **Payment History**: Archived for financial compliance

### File Management
- **Profile Images**: Deleted from storage systems
- **Document Uploads**: Handled according to organization policies
- **Signature Files**: Scheduled for secure deletion
- **Temporary Files**: Immediately removed

## Business Logic
1. **Authentication**: Validates user access token
2. **Eligibility Check**: Verifies user can delete their account
3. **Dependency Check**: Identifies active commitments or blockers
4. **Data Archival**: Archives required data for compliance
5. **Cascading Deletion**: Removes or transfers associated data
6. **State Update**: Updates user state to 'removed'
7. **Recovery Window**: Sets up recovery period if applicable
8. **Audit Logging**: Records account deletion for compliance

## Account Removal Restrictions
Users may not be able to delete their account if they have:
- Active TongPlace assignments as administrator
- Pending document approvals or reviews
- Outstanding payment obligations
- Active contractor or partner company roles
- Unresolved compliance issues

## Recovery Period
- **Duration**: Typically 30 days from deletion
- **Recovery Method**: Use `/users/recover` endpoint with verification
- **Data Restoration**: Most data can be restored during recovery period
- **Permanent Deletion**: After recovery period, deletion becomes permanent

## Compliance Considerations
- **Data Retention**: Some data must be retained for legal/compliance reasons
- **Right to Erasure**: Complies with GDPR and similar privacy regulations
- **Audit Requirements**: Maintains audit trail of deletion operations
- **Business Records**: Financial and legal records may be preserved

## Security Features
- **Authorization**: Users can only delete their own accounts
- **Confirmation**: May require additional confirmation steps
- **Audit Trail**: Complete record of deletion operations
- **Token Invalidation**: All authentication tokens are immediately revoked

## Usage Notes
- Account deletion is typically irreversible after recovery period
- Some data may be retained for legal/compliance requirements
- Related business data may be transferred rather than deleted
- Recovery is possible within the specified recovery period
- All active sessions and tokens are immediately invalidated

## Related Endpoints
- `PATCH /users/recover` - Recover deleted account within recovery period
- `POST /users/sign-out/:connectPlatform` - Sign out before deletion
- `GET /users/permission` - Check account status and permissions