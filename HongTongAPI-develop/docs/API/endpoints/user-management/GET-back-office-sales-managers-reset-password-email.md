# GET /users/back-office/sales-managers/reset-password/email

Complete password reset process from email link.

## Summary
Processes password reset requests initiated via email. This endpoint is called when a sales manager clicks the password reset link in their email. It validates the temporary token and automatically generates a new temporary password, sending it via email.

## HTTP Method and URL
```
GET /users/back-office/sales-managers/reset-password/email
```

## Authentication
**Required**: None (Uses temporary token from email)

## Request Parameters

### Query Parameters
| Parameter | Type | Required | Validation | Description |
|-----------|------|----------|------------|-------------|
| `temporaryToken` | string | Yes | JWT format | Temporary token from password reset email |

## Request Example
```bash
curl -X GET \
  'https://api.tongpeople.com/users/back-office/sales-managers/reset-password/email?temporaryToken=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "New temporary password sent to your email",
  "email": "sales@partner.com",
  "passwordSent": true,
  "temporaryPasswordExpiry": "24 hours",
  "mustChangePassword": true,
  "sentAt": "2024-08-24T13:15:00.000Z"
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `email` | string | Email where new password was sent |
| `passwordSent` | boolean | Confirmation that password email was sent |
| `temporaryPasswordExpiry` | string | How long temporary password is valid |
| `mustChangePassword` | boolean | Whether password must be changed on first login |
| `sentAt` | string | Timestamp when password email was sent |

## Error Responses

### 400 Bad Request
Invalid or malformed token:
```json
{
  "statusCode": 400,
  "message": [
    "temporaryToken must be a JWT"
  ],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Expired or invalid token:
```json
{
  "statusCode": 401,
  "message": "Invalid or expired reset token",
  "error": "Unauthorized"
}
```

### 404 Not Found
Sales manager not found or token not in system:
```json
{
  "statusCode": 404,
  "message": "Sales manager not found or reset token invalid",
  "error": "Not Found"
}
```

### 410 Gone
Token already used or expired:
```json
{
  "statusCode": 410,
  "message": "Reset token has already been used or expired",
  "error": "Gone"
}
```

### 500 Internal Server Error
Password generation or email sending failure:
```json
{
  "statusCode": 500,
  "message": "Failed to reset password",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Token Validation**: Validates JWT token format and signature
2. **Token Verification**: Checks token against Redis storage
3. **User Lookup**: Retrieves sales manager information from token payload
4. **Password Generation**: Generates secure temporary password
5. **Password Update**: Updates user password in database
6. **Email Generation**: Creates password notification email
7. **Email Delivery**: Sends new password via AWS SES
8. **Token Cleanup**: Invalidates used reset token
9. **Audit Logging**: Records successful password reset

## Password Generation
- **Format**: Secure random password meeting policy requirements
- **Length**: 12 characters with mixed case, numbers, and symbols
- **Temporary**: Must be changed on first login
- **Secure**: Uses cryptographically secure random generation
- **Unique**: Each reset generates a different password

## Token Security
- **Single Use**: Each token can only be used once
- **Time Limited**: Tokens expire after 1 hour
- **Signed**: JWT tokens signed with server secret
- **Payload Validation**: Token payload validated against user data
- **Redis Storage**: Token tracking in Redis for additional security

## Email Content (New Password)
The new password email includes:
- Sales manager name and company information
- New temporary password (securely generated)
- Instructions to sign in and change password
- Password change requirement notice
- Security best practices
- Contact information for support

## Security Considerations
- **Token Invalidation**: Used tokens are immediately invalidated
- **Password Policy**: Generated passwords meet all security requirements
- **Forced Change**: Users must change temporary password on first login
- **Audit Trail**: All password resets are logged with timestamps
- **Rate Limiting**: Additional protection against abuse

## Usage Flow
1. User receives password reset email with link
2. User clicks link containing temporary token
3. System validates token and generates new password
4. New password is sent via email
5. User signs in with temporary password
6. User is prompted to change password immediately

## Integration Notes
- **Email Service**: Uses AWS SES for reliable delivery
- **Password Storage**: Passwords are securely hashed before storage
- **Session Management**: May invalidate existing user sessions
- **Authentication**: Temporary passwords work with normal sign-in flow

## Related Endpoints
- `POST /users/back-office/sales-managers/reset-password/email` - Request password reset
- `POST /users/back-office/sales-managers/sign-in` - Sign in with temporary password
- `PATCH /users/back-office/sales-managers/password` - Change password after sign in