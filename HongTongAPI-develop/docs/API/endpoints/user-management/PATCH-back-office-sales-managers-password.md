# PATCH /users/back-office/sales-managers/password

Update sales manager password.

## Summary
Allows sales managers to update their own password. The new password must meet strong password requirements including minimum length, complexity, and character diversity requirements.

## HTTP Method and URL
```
PATCH /users/back-office/sales-managers/password
```

## Authentication
**Required**: Sales Manager Authentication
- **Guard**: `JWTSalesManagerGuard`
- **Token Type**: Sales manager access token
- **Header**: `Authorization: Bearer <sales_manager_token>`

## Request Parameters

### Headers
| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Authorization` | string | Yes | Bearer token for sales manager authentication |

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `password` | string | Yes | Strong password | New password meeting complexity requirements |

#### Password Requirements
- **Minimum length**: 8 characters
- **Minimum lowercase**: 1 character (a-z)
- **Minimum numbers**: 1 digit (0-9)
- **Minimum symbols**: 1 special character (!@#$%^&*()_+{}|:"<>?[]\;',./)
- **No minimum uppercase** required

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/back-office/sales-managers/password' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "password": "newSecure123!"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Password updated successfully",
  "updatedAt": "2024-08-24T12:45:00.000Z",
  "passwordChangeRequired": false
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `updatedAt` | string | Timestamp when password was updated |
| `passwordChangeRequired` | boolean | Whether password change is required on next login |

## Error Responses

### 400 Bad Request
Invalid password format or missing password:
```json
{
  "statusCode": 400,
  "message": [
    "password must be longer than or equal to 8 characters",
    "password must contain at least 1 lowercase letter",
    "password must contain at least 1 number",
    "password must contain at least 1 symbol"
  ],
  "error": "Bad Request"
}
```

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
Insufficient permissions (non-sales-manager):
```json
{
  "statusCode": 403,
  "message": "Sales manager privileges required",
  "error": "Forbidden"
}
```

### 422 Unprocessable Entity
Password reuse or policy violation:
```json
{
  "statusCode": 422,
  "message": "Password cannot be the same as current password",
  "error": "Unprocessable Entity"
}
```

### 500 Internal Server Error
Server error during password update:
```json
{
  "statusCode": 500,
  "message": "Failed to update password",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Authentication**: Validates sales manager access token
2. **Password Validation**: Validates password against strong password policy
3. **Password Check**: Ensures new password is different from current password
4. **Password Hashing**: Securely hashes the new password
5. **Database Update**: Updates password in user record
6. **Session Management**: Optionally invalidates existing sessions
7. **Audit Logging**: Records password change event

## Password Policy Details
- **Character Requirements**: Must include lowercase, numbers, and symbols
- **Length**: Minimum 8 characters
- **History**: Cannot reuse recent passwords
- **Complexity**: Balanced security without overly restrictive uppercase requirements
- **Format**: String type with comprehensive validation

## Security Features
- Password is securely hashed using industry-standard algorithms
- Old password verification may be required in enhanced security modes
- All password changes are logged for security auditing
- Sessions may be invalidated after password change
- Rate limiting prevents brute force attacks

## Usage Notes
- Password changes take effect immediately
- Users may be required to sign in again after password change
- Strong password validation ensures security compliance
- Password history prevents reuse of recent passwords
- Changes are logged for security monitoring

## Integration Notes
- Password changes may trigger email notifications
- Multi-factor authentication settings remain unchanged
- API tokens may need to be refreshed after password change
- Session management varies based on security configuration

## Related Endpoints
- `POST /users/back-office/sales-managers/reset-password/email` - Request password reset
- `GET /users/back-office/sales-managers/reset-password/email` - Process password reset
- `POST /users/back-office/sales-managers/sign-in` - Sign in with new password