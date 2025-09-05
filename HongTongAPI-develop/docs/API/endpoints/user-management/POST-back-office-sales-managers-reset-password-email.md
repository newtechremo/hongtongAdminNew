# POST /users/back-office/sales-managers/reset-password/email

Request password reset email for sales manager.

## Summary
Initiates a password reset process for sales managers by sending a password reset email with a temporary token. This endpoint allows sales managers to reset their password when they cannot access their account through normal channels.

## HTTP Method and URL
```
POST /users/back-office/sales-managers/reset-password/email
```

## Authentication
**Required**: None (Public endpoint for password recovery)

## Request Parameters

### Request Body
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `email` | string | Yes | Email format | Email address of the sales manager requesting password reset |

## Request Example
```bash
curl -X POST \
  'https://api.tongpeople.com/users/back-office/sales-managers/reset-password/email' \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "sales@partner.com"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "message": "Password reset email sent successfully",
  "email": "sales@partner.com",
  "expiresIn": "1 hour",
  "sentAt": "2024-08-24T13:00:00.000Z"
}
```

### Response Fields
| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Success confirmation message |
| `email` | string | Email address where reset link was sent |
| `expiresIn` | string | Token expiration time (human readable) |
| `sentAt` | string | Timestamp when email was sent |

## Error Responses

### 400 Bad Request
Invalid email format or missing email:
```json
{
  "statusCode": 400,
  "message": [
    "email must be a valid email"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found
Email not found or not associated with sales manager:
```json
{
  "statusCode": 404,
  "message": "Sales manager with email sales@partner.com not found",
  "error": "Not Found"
}
```

### 429 Too Many Requests
Rate limiting - too many reset requests:
```json
{
  "statusCode": 429,
  "message": "Too many password reset requests. Please wait before trying again.",
  "error": "Too Many Requests",
  "retryAfter": 300
}
```

### 500 Internal Server Error
Email service error or server failure:
```json
{
  "statusCode": 500,
  "message": "Failed to send password reset email",
  "error": "Internal Server Error"
}
```

## Business Logic
1. **Email Validation**: Validates email format and existence
2. **User Lookup**: Finds sales manager associated with the email
3. **Rate Limiting**: Prevents abuse by limiting reset requests
4. **Token Generation**: Creates secure temporary token with expiration
5. **Email Template**: Generates password reset email with token
6. **Email Delivery**: Sends email through AWS SES service
7. **Redis Storage**: Stores temporary token for validation
8. **Audit Logging**: Records password reset request

## Email Content
The password reset email includes:
- Sales manager name and company information
- Temporary password reset link with embedded token
- Link expiration time (1 hour)
- Contact information for support
- Security notice about password reset request

## Security Features
- **Rate Limiting**: Prevents brute force attacks on password reset
- **Token Expiration**: Reset tokens expire after 1 hour
- **Single Use**: Each token can only be used once
- **Secure Token**: Cryptographically secure temporary tokens
- **Email Verification**: Requires access to registered email
- **Audit Trail**: All reset attempts are logged

## Token Management
- **Format**: JWT token signed by API server
- **Payload**: Contains sales manager UUID, email, and company info
- **Storage**: Stored in Redis with TTL (Time To Live)
- **Validation**: Verified on subsequent reset completion
- **Security**: Cannot be tampered with or reused

## Rate Limiting
- **Limit**: Maximum 3 reset requests per email per hour
- **Window**: Rolling 1-hour window
- **Storage**: Rate limit data stored in Redis
- **Response**: 429 status with retry-after header

## Usage Notes
- This is a public endpoint that doesn't require authentication
- Multiple reset requests for the same email are rate-limited
- Each new request invalidates previous unused tokens
- Email delivery may take a few minutes
- Check spam folders if email is not received

## Integration Details
- **Email Service**: Uses AWS SES for reliable email delivery
- **Template**: Branded email template with company styling
- **Localization**: Email content adapted based on user locale
- **Analytics**: Email delivery and open rates are tracked

## Related Endpoints
- `GET /users/back-office/sales-managers/reset-password/email` - Complete password reset
- `PATCH /users/back-office/sales-managers/password` - Update password after reset
- `POST /users/back-office/sales-managers/sign-in` - Sign in after reset