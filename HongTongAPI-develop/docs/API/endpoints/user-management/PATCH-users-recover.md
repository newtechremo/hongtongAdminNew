# PATCH /users/recover

Recover a deleted user account within recovery period.

## Summary
Restores a previously deleted user account and associated data within the recovery period. This endpoint allows users to undo account deletion and restore their access to the system with most of their original data intact.

## HTTP Method and URL
```
PATCH /users/recover
```

## Authentication
**Required**: None (Public endpoint for account recovery)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | string | Yes | Mobile phone format | Phone number of the deleted account |
| `locale` | string | Yes | Mobile locale | Phone number locale/region code |

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/recover' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "locale": "ko-KR"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "User account recovered successfully",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "active",
    "recoveredAt": "2024-08-24T16:30:00.000Z",
    "originalRemovedAt": "2024-08-10T16:00:00.000Z"
  },
  "recovery": {
    "recoverySuccessful": true,
    "dataRestored": {
      "profile": true,
      "permissions": true,
      "attendanceHistory": true,
      "documents": true,
      "files": false
    },
    "recoveryDeadline": "2024-09-10T16:00:00.000Z",
    "daysRemaining": 15
  },
  "nextSteps": {
    "passwordReset": true,
    "profileVerification": false,
    "canSignIn": true
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `user` | object | Recovered user information |
| `user.state` | string | User state (active) |
| `user.recoveredAt` | string | Timestamp of recovery |
| `user.originalRemovedAt` | string | When account was originally deleted |
| `recovery` | object | Details of recovery operation |
| `recovery.dataRestored` | object | Which data components were restored |
| `recovery.recoveryDeadline` | string | Original recovery deadline |
| `recovery.daysRemaining` | number | Days that were remaining for recovery |
| `nextSteps` | object | Recommended next steps after recovery |
| `nextSteps.passwordReset` | boolean | Whether password should be reset |
| `nextSteps.canSignIn` | boolean | Whether user can sign in immediately |

## Error Responses

### 400 Bad Request
Invalid phone format or locale:
```json
{
  "statusCode": 400,
  "message": [
    "phone must be a valid mobile phone number for locale ko-KR"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found
Account not found or not in recoverable state:
```json
{
  "statusCode": 404,
  "message": "No recoverable account found for phone number 01012345678",
  "error": "Not Found"
}
```

### 410 Gone
Recovery period has expired:
```json
{
  "statusCode": 410,
  "message": "Recovery period has expired for this account",
  "error": "Gone",
  "details": {
    "removedAt": "2024-07-10T16:00:00.000Z",
    "recoveryDeadline": "2024-08-10T16:00:00.000Z",
    "expiredDays": 14
  }
}
```

### 409 Conflict
Account is not in removed state:
```json
{
  "statusCode": 409,
  "message": "Account is not in removed state or already recovered",
  "error": "Conflict",
  "details": {
    "currentState": "active",
    "canRecover": false
  }
}
```

### 500 Internal Server Error
Server error during recovery:
```json
{
  "statusCode": 500,
  "message": "Failed to recover user account",
  "error": "Internal Server Error"
}
```

## Data Recovery Process

### Core User Data
- **User Account**: Account status restored to active
- **Profile Information**: Personal data and settings restored
- **Authentication**: Login capabilities reactivated
- **Account State**: State changed from 'removed' to 'active'

### Permissions and Access
- **User Permissions**: Previous permissions are restored
- **Role Assignments**: Organization roles are reactivated
- **Team Memberships**: Team assignments are restored
- **Access Rights**: Site and document access restored

### Business Data
- **Attendance History**: Historical attendance records restored
- **Document Access**: Document permissions and history restored
- **Project Assignments**: Active project roles restored
- **Payment History**: Financial history remains accessible

### Files and Media
- **Profile Images**: May not be recoverable if physically deleted
- **Signature Files**: Digital signatures restored if available
- **Document Uploads**: Organization documents typically restored
- **Temporary Files**: Usually not recoverable

## Business Logic
1. **Account Lookup**: Finds account by phone number and locale
2. **Recovery Eligibility**: Verifies account is in 'removed' state
3. **Recovery Period Check**: Ensures recovery deadline hasn't passed
4. **Data Restoration**: Restores archived data and settings
5. **Permission Restoration**: Reactivates permissions and roles
6. **State Update**: Changes account state to 'active'
7. **Token Cleanup**: Invalidates old authentication tokens
8. **Audit Logging**: Records account recovery event

## Recovery Limitations
- **File Recovery**: Some files may be permanently deleted
- **Time Sensitive Data**: Some real-time data may not be recoverable
- **Third-party Integrations**: External service connections may need reconfiguration
- **Device Tokens**: Push notification tokens may need re-registration

## Recovery Period Rules
- **Standard Period**: Typically 30 days from deletion
- **Grace Period**: No additional grace period after expiration
- **Business Days**: Calendar days, not business days
- **Timezone**: Based on account's original timezone setting

## Security Considerations
- **Phone Verification**: Recovery requires phone number and locale match
- **Password Reset**: Users may need to reset password after recovery
- **Token Invalidation**: All previous tokens are invalidated during recovery
- **Audit Trail**: Recovery operations are logged for security monitoring

## Post-Recovery Steps
1. **Password Reset**: Recommended to reset password for security
2. **Profile Verification**: Review and update profile information
3. **Device Registration**: Re-register device tokens if needed
4. **Permission Review**: Verify restored permissions are correct
5. **Data Validation**: Check that critical data was restored properly

## Usage Notes
- Recovery is only possible within the designated recovery period
- Some data types may not be fully recoverable
- Users should verify their data after successful recovery
- Password reset is recommended after recovery for security
- Device tokens may need to be re-registered

## Business Impact
- **Team Assignments**: Restored users resume their team roles
- **Project Continuity**: Active projects regain team member access
- **Document Access**: Historical document permissions are restored
- **Compliance**: Recovery maintains audit trails and compliance data

## Related Endpoints
- `DELETE /users/` - Delete account (creates recoverable state)
- `PATCH /users/reset-password` - Reset password after recovery
- `GET /users/permission` - Verify restored permissions
- `POST /users/sign-in` - Sign in after successful recovery