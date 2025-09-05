# GET /v1/users/back-office/sales-managers/reset-password/email - Sales Manager Password Reset Email

## Overview
**Endpoint:** `GET /v1/users/back-office/sales-managers/reset-password/email`  
**Description:** Retrieves and sends password reset email for sales manager accounts with secure email verification  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT Sales Manager Token or JWT Back Office Admin Token
- **Guard:** `JWTSalesManagerGuard` or `JWTBackOfficeAdminGuard`
- **Minimum Role:** Sales Manager or Back Office Administrator

## Request Parameters

### Query Parameters
| Parameter | Type   | Required | Description                           |
|-----------|--------|----------|---------------------------------------|
| email     | string | Yes      | Sales manager email address for reset |
| lang      | string | No       | Language for email template (ko, en)  |

### Example Request
```http
GET /v1/users/back-office/sales-managers/reset-password/email?email=sales.manager@company.com&lang=ko
Authorization: Bearer <sales_manager_or_admin_jwt_token>
```

## Response Format

### Success Response (200)
```json
{
  "emailSent": true,
  "recipientEmail": "sales.manager@company.com",
  "messageId": "0000014a-f4d4-4d85-9b7a-123456789012",
  "timestamp": "2024-08-28T15:45:00Z",
  "resetToken": {
    "tokenId": "rst_1234567890abcdef",
    "expiresAt": "2024-08-28T16:45:00Z",
    "expiresInMinutes": 60
  },
  "emailTemplate": {
    "templateName": "sales-manager-password-reset-ko",
    "subject": "현장통 세일즈 매니저 비밀번호 재설정",
    "language": "ko"
  },
  "securityMeasures": {
    "requiresEmailVerification": true,
    "maxAttempts": 3,
    "remainingAttempts": 2,
    "lockoutExpiresAt": null
  }
}
```

### Error Responses

#### 400 Bad Request - Invalid Email
```json
{
  "statusCode": 400,
  "message": "Invalid email address format",
  "error": "Bad Request",
  "details": {
    "field": "email",
    "providedValue": "invalid-email",
    "expectedFormat": "valid.email@domain.com"
  }
}
```

#### 404 Not Found - Sales Manager Not Found
```json
{
  "statusCode": 404,
  "message": "Sales manager with email sales.manager@company.com not found",
  "error": "Not Found",
  "details": {
    "searchEmail": "sales.manager@company.com",
    "suggestion": "Verify email address or contact administrator"
  }
}
```

#### 429 Too Many Requests - Rate Limited
```json
{
  "statusCode": 429,
  "message": "Too many password reset attempts. Account temporarily locked",
  "error": "Too Many Requests",
  "details": {
    "lockoutExpiresAt": "2024-08-28T17:00:00Z",
    "lockoutRemainingMinutes": 15,
    "maxAttemptsPerHour": 3
  }
}
```

#### 403 Forbidden - Account Status
```json
{
  "statusCode": 403,
  "message": "Password reset not allowed for inactive account",
  "error": "Forbidden",
  "details": {
    "accountStatus": "INACTIVE",
    "reason": "Account has been deactivated",
    "contactSupport": true
  }
}
```

## Business Logic & Features

### Email Security & Verification
- **Secure Token Generation:** Cryptographically secure password reset tokens
- **Email Verification:** Double verification process for enhanced security
- **Template Localization:** Korean and English email templates
- **Delivery Tracking:** AWS SES integration with delivery confirmation

### Account Protection
- **Rate Limiting:** Maximum 3 attempts per hour per account
- **Account Lockout:** Temporary lockout after excessive attempts
- **Token Expiration:** Reset tokens expire after 1 hour
- **Audit Logging:** All reset attempts logged for security monitoring

### Sales Manager Workflow
- **Role Verification:** Confirms user has sales manager privileges
- **Account Status Check:** Ensures account is active and eligible for reset
- **Multi-channel Notification:** Email delivery with fallback options
- **Reset Link Generation:** Secure reset links with embedded tokens

## Email Template Content

### Korean Template
```html
<!DOCTYPE html>
<html>
<head>
    <title>현장통 비밀번호 재설정</title>
</head>
<body>
    <h2>현장통 세일즈 매니저 비밀번호 재설정</h2>
    <p>안녕하세요 {{salesManagerName}}님,</p>
    <p>현장통 세일즈 매니저 계정의 비밀번호 재설정을 요청하셨습니다.</p>
    
    <div style="margin: 20px 0;">
        <a href="{{resetLink}}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px;">
            비밀번호 재설정
        </a>
    </div>
    
    <p><strong>보안 정보:</strong></p>
    <ul>
        <li>이 링크는 1시간 후 만료됩니다</li>
        <li>링크는 1회만 사용 가능합니다</li>
        <li>요청하지 않았다면 이 이메일을 무시하세요</li>
    </ul>
    
    <p>문의사항이 있으시면 고객지원팀에 연락주세요.</p>
    <p>현장통 팀 드림</p>
</body>
</html>
```

### English Template
```html
<!DOCTYPE html>
<html>
<head>
    <title>HyeonJangTong Password Reset</title>
</head>
<body>
    <h2>HyeonJangTong Sales Manager Password Reset</h2>
    <p>Hello {{salesManagerName}},</p>
    <p>You have requested a password reset for your HyeonJangTong sales manager account.</p>
    
    <div style="margin: 20px 0;">
        <a href="{{resetLink}}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px;">
            Reset Password
        </a>
    </div>
    
    <p><strong>Security Information:</strong></p>
    <ul>
        <li>This link expires in 1 hour</li>
        <li>The link can only be used once</li>
        <li>If you didn't request this, please ignore this email</li>
    </ul>
    
    <p>Contact support if you have any questions.</p>
    <p>HyeonJangTong Team</p>
</body>
</html>
```

## Implementation Notes

### AWS SES Integration
- **Email Service:** Uses AWS Simple Email Service for reliable delivery
- **Template Management:** Email templates stored in AWS SES
- **Delivery Analytics:** Tracks email delivery, opens, and clicks
- **Bounce Handling:** Automatic handling of bounced emails

### Security Implementation
- **Token Storage:** Reset tokens stored in Redis with TTL
- **Encryption:** All sensitive data encrypted in transit and at rest
- **IP Tracking:** Request IP addresses logged for security analysis
- **Device Fingerprinting:** Basic device information captured for fraud prevention

### Database Operations
- **Account Lookup:** Efficient email-based sales manager account queries
- **Status Verification:** Real-time account status and permission checking
- **Attempt Tracking:** Rate limiting data stored in Redis
- **Audit Trail:** Comprehensive logging of all password reset activities

## Korean Sales Management Context

### Business Role Integration
- **Sales Territory Management:** Integration with Korean regional sales territories
- **Client Relationship Management:** Links to construction client management systems
- **Performance Tracking:** Integration with sales performance metrics
- **Compliance Requirements:** Meets Korean business data protection standards

### Language & Localization
- **Korean Business Culture:** Email templates reflect Korean business communication style
- **Time Zone Handling:** All timestamps in Korea Standard Time (KST)
- **Legal Compliance:** Meets Korean personal data protection laws
- **Business Hour Awareness:** Email delivery optimized for Korean business hours

## Usage Examples

### Basic Password Reset Request
```javascript
const response = await fetch(
  '/v1/users/back-office/sales-managers/reset-password/email?email=sales.manager@company.com',
  {
    headers: {
      'Authorization': `Bearer ${salesManagerToken}`,
      'Content-Type': 'application/json'
    }
  }
);

const resetResponse = await response.json();
if (resetResponse.emailSent) {
  console.log(`Reset email sent to ${resetResponse.recipientEmail}`);
  console.log(`Token expires at: ${resetResponse.resetToken.expiresAt}`);
}
```

### With Language Specification
```javascript
const response = await fetch(
  '/v1/users/back-office/sales-managers/reset-password/email?email=sales.manager@company.com&lang=en',
  {
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Error Handling
```javascript
try {
  const response = await fetch('/v1/users/back-office/sales-managers/reset-password/email?email=sales.manager@company.com');
  
  if (response.status === 429) {
    const error = await response.json();
    console.log(`Account locked until: ${error.details.lockoutExpiresAt}`);
    return;
  }
  
  const data = await response.json();
  console.log('Password reset email sent successfully');
} catch (error) {
  console.error('Failed to send password reset email:', error);
}
```

## Security Best Practices

### For Administrators
- **Regular Monitoring:** Monitor failed reset attempts for security threats
- **Account Reviews:** Regularly review sales manager account statuses
- **Email Verification:** Verify email addresses are current and secure
- **Access Audits:** Regular audits of password reset access patterns

### For Sales Managers
- **Secure Email:** Use secure email providers for business communications
- **Prompt Action:** Act on reset emails promptly due to short expiration
- **Verification:** Verify reset request authenticity before clicking links
- **Reporting:** Report suspicious reset emails to IT security team

## Related APIs
- `PATCH /v1/users/back-office/sales-managers/password` - Update sales manager password
- `POST /v1/users/back-office/sales-managers/reset-password/email` - Request password reset
- `GET /v1/users/back-office/sales-managers/:salesManagerUUID/profiles/detail` - Get sales manager profile
- `POST /v1/users/back-office/sales-managers/sign-in` - Sales manager authentication

## Important Notes

⚠️ **Security Critical:** This endpoint handles sensitive authentication flows and must be properly secured.

⚠️ **Rate Limiting:** Aggressive rate limiting prevents abuse and protects against brute force attacks.

🔒 **Data Privacy:** All email addresses and personal information handled according to Korean data protection laws.

💡 **User Experience:** Email templates designed for clear, professional communication with sales managers.