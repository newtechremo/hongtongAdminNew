# PATCH /users/set-password

Set password for user account after creation.

## Summary
Sets the password for a newly created user account. This endpoint is used as the second step in the user registration process, after account creation but before profile initialization. The password must meet HongTong security requirements.

## HTTP Method and URL
```
PATCH /users/set-password
```

## Authentication
**Required**: None (Public endpoint for account setup)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | string | Yes | Phone format | User phone number (ID) |
| `password` | string | Yes | HongTong password | Password meeting security requirements |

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
  'https://api.tongpeople.com/users/set-password' \
  -H 'Content-Type: application/json' \
  -d '{
    "phone": "01012345678",
    "password": "securePass123!"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Password set successfully",
  "user": {
    "uuid": "123e4567-e89b-12d3-a456-426614174000",
    "phone": "01012345678",
    "state": "password_set",
    "passwordSetAt": "2024-08-24T14:15:00.000Z"
  },
  "nextSteps": {
    "profileInitialize": true,
    "termsAgreement": true,
    "canSignIn": false
  }
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `user` | object | Updated user information |
| `user.uuid` | string | User unique identifier |
| `user.phone` | string | Phone number (login ID) |
| `user.state` | string | Updated account state |
| `user.passwordSetAt` | string | Timestamp when password was set |
| `nextSteps` | object | Remaining steps to complete account setup |
| `nextSteps.profileInitialize` | boolean | Whether profile needs initialization |
| `nextSteps.termsAgreement` | boolean | Whether terms need acceptance |
| `nextSteps.canSignIn` | boolean | Whether user can sign in yet |

## Error Responses

### 400 Bad Request
Invalid phone or password format:
```json
{
  "statusCode": 400,
  "message": [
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

### 409 Conflict
Password already set for this account:
```json
{
  "statusCode": 409,
  "message": "Password already set for this account",
  "error": "Conflict"
}
```

### 422 Unprocessable Entity
Password policy violation:
```json
{
  "statusCode": 422,
  "message": "Password does not meet security requirements",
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

### 500 Internal Server Error
Server error during password setting:
```json
{
  "statusCode": 500,
  "message": "Failed to set password",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **User Lookup**: Finds user by phone number
2. **State Validation**: Ensures account is in correct state for password setting
3. **Password Validation**: Validates password against HongTong policy
4. **Password Hashing**: Securely hashes password before storage
5. **State Update**: Updates account state to reflect password completion
6. **Transaction**: Ensures atomic password setting operation
7. **Audit Logging**: Records password setting event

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

## Account State Progression
- **Before**: `inactive` (account created, no password)
- **After**: `password_set` (password set, profile needed)
- **Next**: `profile_initialized` (after profile setup)
- **Final**: `active` (after terms acceptance)

## Security Features
- Password is immediately hashed using secure algorithms
- Original password is never stored in plain text
- Account state prevents premature sign-in attempts
- Password setting is logged for security auditing
- Rate limiting may apply to prevent brute force attempts

## Usage Notes
- Phone number must match an existing account in `inactive` state
- Password cannot be changed through this endpoint after initial setting
- Account remains unusable until profile initialization and terms acceptance
- Both PIN and strong password formats are supported for user convenience

## Business Rules
- Each account can only set password once through this endpoint
- Password changes after initial setup require different endpoints
- Account must progress through states sequentially
- Phone number serves as the unique identifier throughout the process

## Related Endpoints
- `POST /users/create-account` - Create account (previous step)
- `POST /users/profile-initialize` - Initialize profile (next step)  
- `PATCH /users/terms-of-service-agreement` - Accept terms (final step)
- `PATCH /users/reset-password` - Change password for active accounts