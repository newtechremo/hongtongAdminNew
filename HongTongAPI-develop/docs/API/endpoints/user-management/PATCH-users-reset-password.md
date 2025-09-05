# PATCH /v1/users/reset-password

## Overview
사용자의 비밀번호를 재설정하는 API입니다. 전화번호와 새 비밀번호를 사용하여 기존 비밀번호를 변경하며, 건설업계의 다양한 사용자(내국인/외국인 근로자)의 접근성을 고려한 유연한 비밀번호 정책을 지원합니다.

## Technical Specification

### Method & Path
- **Method**: `PATCH`
- **Path**: `/v1/users/reset-password`
- **Authentication**: None (Public endpoint with additional security measures)

## Authentication
**Required**: None (Public endpoint for password recovery)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | string | Yes | Phone format | User phone number (ID) |
| `password` | string | Yes | HongTong password | New password meeting security requirements |

#### Password Requirements
The password must be either:
- **6-digit PIN**: Exactly 6 numeric characters (e.g., "123456")
- **Strong Password**: Minimum 8 characters including:
  - At least 1 lowercase letter (a-z)
  - At least 1 number (0-9) 
  - At least 1 special character (!@#$%^&*()_+{}|:"<>?[]\;',./)

## Request Example
```bash
curl -X PATCH \
  'https://api.tongpeople.com/users/reset-password' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "password": "newSecurePass123!"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Password reset successfully",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "active",
    "passwordResetAt": "2024-08-24T17:00:00.000Z"
  },
  "security": {
    "tokensInvalidated": true,
    "sessionsTerminated": true,
    "requireReauth": true
  },
  "nextSteps": {
    "signInRequired": true,
    "canUseBiometrics": false
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `user` | object | Updated user information |
| `user.passwordResetAt` | string | Timestamp when password was reset |
| `security` | object | Security actions taken |
| `security.tokensInvalidated` | boolean | Whether existing tokens were invalidated |
| `security.sessionsTerminated` | boolean | Whether active sessions were ended |
| `security.requireReauth` | boolean | Whether re-authentication is required |
| `nextSteps` | object | Required next steps |
| `nextSteps.signInRequired` | boolean | Whether sign-in is required |
| `nextSteps.canUseBiometrics` | boolean | Whether biometric auth is available |

## Error Responses

### 400 Bad Request
Invalid phone or password format:
```json
{
  "statusCode": 400,
  "message": [
    "phone must be a string",
    "password must be either 6 digits or meet strong password requirements"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found
User not found with provided phone number:
```json
{
  "statusCode": 404,
  "message": "User with phone number 01012345678 not found",
  "error": "Not Found"
}
```

### 403 Forbidden
Account not eligible for password reset:
```json
{
  "statusCode": 403,
  "message": "Account not eligible for password reset",
  "error": "Forbidden",
  "details": {
    "reason": "Account is not in active state",
    "currentState": "removed",
    "suggestedAction": "Recover account first"
  }
}
```

### 422 Unprocessable Entity
Password policy violation or same as current:
```json
{
  "statusCode": 422,
  "message": "Password does not meet security requirements or is same as current password",
  "error": "Unprocessable Entity",
  "details": {
    "requirements": {
      "minLength": 8,
      "requireLowercase": true,
      "requireNumbers": true,
      "requireSymbols": true
    }
  }
}
```

### 429 Too Many Requests
Rate limiting - too many reset attempts:
```json
{
  "statusCode": 429,
  "message": "Too many password reset attempts. Please wait before trying again.",
  "error": "Too Many Requests",
  "retryAfter": 300
}
```

### 500 Internal Server Error
Server error during password reset:
```json
{
  "statusCode": 500,
  "message": "Failed to reset password",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **User Lookup**: Finds user by phone number
2. **Eligibility Check**: Verifies account is in active state
3. **Rate Limiting**: Prevents abuse of password reset functionality
4. **Password Validation**: Validates new password against policy
5. **Password Comparison**: Ensures new password is different from current
6. **Password Hashing**: Securely hashes new password
7. **Security Cleanup**: Invalidates existing tokens and sessions
8. **State Update**: Records password reset timestamp
9. **Audit Logging**: Records password reset event

## Password Policy Details
The HongTong password policy accepts two formats:

### Simple PIN (6 digits)
- Exactly 6 numeric characters
- Easy to remember for basic users
- Suitable for mobile-first usage

### Strong Password (8+ characters)  
- Minimum 8 characters total
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character
- No uppercase requirement (user-friendly)

## Security Features
- **Token Invalidation**: All existing access tokens are invalidated
- **Session Termination**: All active sessions are terminated
- **Password Hashing**: New password is securely hashed before storage
- **Rate Limiting**: Prevents brute force attacks on password reset
- **Audit Trail**: Complete record of password reset operations
- **Account State Validation**: Only active accounts can reset passwords

## Rate Limiting
- **Limit**: Maximum 5 password reset attempts per phone per hour
- **Window**: Rolling 1-hour window
- **Lockout**: Temporary lockout after excessive attempts
- **Recovery**: Rate limit resets after successful password change

## Account State Requirements
Password reset is only available for accounts in the following states:
- **Active**: Fully functional accounts
- **Password Expired**: Accounts with expired passwords
- **Force Reset**: Accounts flagged for mandatory password reset

Accounts in these states cannot reset passwords:
- **Inactive**: Incomplete account setup
- **Removed**: Deleted accounts (use recovery instead)
- **Suspended**: Suspended accounts

## Security Considerations
- **Phone Verification**: Relies on phone number as identity verification
- **No Email Required**: Does not require email verification
- **Immediate Effect**: Password change takes effect immediately
- **Session Management**: All existing sessions are terminated
- **Token Security**: All authentication tokens are invalidated

## Usage Notes
- Password reset requires knowledge of the registered phone number
- New password cannot be the same as the current password
- All active sessions are terminated after successful reset
- Users must sign in again with the new password
- Biometric authentication may need to be re-enabled

## Integration Impact
- **Mobile Apps**: Users need to re-authenticate in mobile applications
- **Web Sessions**: All web sessions are terminated
- **API Tokens**: All API tokens are invalidated
- **Third-party Integration**: Connected services may require re-authentication

## Related Endpoints
- `POST /users/sign-in` - Sign in with new password
- `PATCH /users/recover` - Recover account if deleted
- `POST /users/back-office/sales-managers/reset-password/email` - Sales manager password reset
- `GET /users/permission` - Check permissions after reset