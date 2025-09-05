# PATCH /v1/users/back-office/sales-managers/password - Update Sales Manager Password

## Overview
**Endpoint:** `PATCH /v1/users/back-office/sales-managers/password`  
**Description:** Updates sales manager password with strong password validation and security measures  
**Version:** v1  
**Last Updated:** 2025-08-28

## Authentication & Authorization
- **Authentication Required:** Yes
- **Authorization:** JWT Sales Manager Token or JWT Back Office Admin Token
- **Guard:** `JWTSalesManagerGuard` or `JWTBackOfficeAdminGuard`
- **Minimum Role:** Sales Manager (own account) or Back Office Administrator

## Request Parameters

### Request Body
```json
{
  "password": "newSecurePassword123!",
  "currentPassword": "currentPassword123!",
  "confirmPassword": "newSecurePassword123!"
}
```

### Body Parameters
| Parameter       | Type   | Required | Description                              |
|----------------|--------|----------|------------------------------------------|
| password       | string | Yes      | New password (strong password required)  |
| currentPassword| string | No*      | Current password (required for self-update) |
| confirmPassword| string | Yes      | Password confirmation for validation     |

*Required when sales manager updates own password, optional for admin updates

### Example Request
```http
PATCH /v1/users/back-office/sales-managers/password
Authorization: Bearer <sales_manager_jwt_token>
Content-Type: application/json

{
  "password": "MyNewSecure2024!",
  "currentPassword": "MyOldPassword123!",
  "confirmPassword": "MyNewSecure2024!"
}
```

## Response Format

### Success Response (200)
```json
{
  "passwordUpdated": true,
  "salesManager": {
    "uuid": "sm-123e4567-e89b-12d3-a456-426614174000",
    "email": "sales.manager@company.com",
    "name": "김세일즈",
    "lastPasswordUpdate": "2024-08-28T16:30:00Z",
    "passwordStrength": "STRONG",
    "accountStatus": "ACTIVE"
  },
  "securityInfo": {
    "passwordChangeCount": 5,
    "lastLogin": "2024-08-28T09:15:00Z",
    "sessionInvalidated": true,
    "newSessionRequired": true
  },
  "passwordPolicy": {
    "minLength": 8,
    "requiresUppercase": false,
    "requiresLowercase": true,
    "requiresNumbers": true,
    "requiresSymbols": true,
    "historyCheck": 5
  }
}
```

### Error Responses

#### 400 Bad Request - Weak Password
```json
{
  "statusCode": 400,
  "message": "Password does not meet security requirements",
  "error": "Bad Request",
  "details": {
    "passwordStrength": "WEAK",
    "violations": [
      "Password must be at least 8 characters long",
      "Password must contain at least 1 lowercase letter",
      "Password must contain at least 1 number",
      "Password must contain at least 1 special character"
    ],
    "suggestions": [
      "Use a mix of letters, numbers, and special characters",
      "Avoid common words and patterns",
      "Consider using a passphrase"
    ]
  }
}
```

#### 400 Bad Request - Password Confirmation Mismatch
```json
{
  "statusCode": 400,
  "message": "Password confirmation does not match new password",
  "error": "Bad Request",
  "details": {
    "field": "confirmPassword",
    "issue": "MISMATCH"
  }
}
```

#### 400 Bad Request - Password Reuse
```json
{
  "statusCode": 400,
  "message": "New password cannot be the same as recent passwords",
  "error": "Bad Request",
  "details": {
    "reason": "PASSWORD_HISTORY_VIOLATION",
    "historyDepth": 5,
    "message": "Please choose a password you haven't used recently"
  }
}
```

#### 401 Unauthorized - Invalid Current Password
```json
{
  "statusCode": 401,
  "message": "Current password is incorrect",
  "error": "Unauthorized",
  "details": {
    "field": "currentPassword",
    "attemptsRemaining": 2,
    "lockoutWarning": "Account will be locked after 3 failed attempts"
  }
}
```

#### 403 Forbidden - Account Locked
```json
{
  "statusCode": 403,
  "message": "Account temporarily locked due to multiple failed password attempts",
  "error": "Forbidden",
  "details": {
    "lockoutExpiresAt": "2024-08-28T17:30:00Z",
    "lockoutRemainingMinutes": 25,
    "unlockMethod": "ADMIN_UNLOCK_OR_WAIT"
  }
}
```

## Password Requirements

### Strong Password Policy
- **Minimum Length:** 8 characters
- **Lowercase Letters:** At least 1 required
- **Numbers:** At least 1 required
- **Special Characters:** At least 1 required (!@#$%^&*()_+-=[]{}|;:,.<>?)
- **Uppercase Letters:** Not required (flexible for Korean users)

### Security Validation
- **Password History:** Cannot reuse last 5 passwords
- **Common Password Check:** Rejects commonly used passwords
- **Dictionary Attack Prevention:** Blocks dictionary words
- **Pattern Recognition:** Prevents simple patterns (123456, abcdef, etc.)

### Korean Context Considerations
- **Korean Character Support:** Supports mixed Korean-English passwords
- **Business Environment:** Flexible uppercase requirement for Korean business users
- **Cultural Patterns:** Aware of Korean naming and date patterns to prevent

## Business Logic & Features

### Password Security
- **Strength Validation:** Real-time password strength assessment
- **Hash Storage:** Passwords stored using bcrypt with salt
- **History Tracking:** Maintains password change history for security
- **Breach Detection:** Integration with known password breach databases

### Account Protection
- **Current Password Verification:** Requires current password for self-updates
- **Session Invalidation:** Invalidates all existing sessions after password change
- **Failed Attempt Tracking:** Tracks and limits failed password change attempts
- **Admin Override:** Administrators can update without current password

### Audit & Compliance
- **Change Logging:** All password changes logged with timestamps and IP addresses
- **Security Events:** Password changes trigger security event notifications
- **Compliance Tracking:** Maintains records for security audit requirements
- **User Notification:** Optional email notification of password changes

## Implementation Notes

### Security Implementation
- **Bcrypt Hashing:** Industry-standard password hashing with configurable rounds
- **Salt Generation:** Unique salt generated for each password
- **Timing Attack Prevention:** Constant-time password comparison
- **Memory Security:** Secure password handling in memory with cleanup

### Database Operations
- **Atomic Updates:** Password and metadata updated atomically
- **History Management:** Password history cleanup after retention period
- **Index Optimization:** Efficient queries for password validation
- **Transaction Safety:** All operations within database transactions

### Session Management
- **Token Invalidation:** All JWT tokens invalidated after password change
- **Active Session Cleanup:** Removes all active sessions for the user
- **New Session Generation:** Generates new session tokens if needed
- **Device Notification:** Optional notification to all registered devices

## Korean Sales Management Context

### Business Integration
- **CRM Integration:** Password changes may trigger CRM access token updates
- **Sales Territory Systems:** Maintains access to regional sales systems
- **Client Data Protection:** Enhanced security for customer data access
- **Compliance Requirements:** Meets Korean business data security standards

### Cultural Considerations
- **Korean Language Support:** Error messages and notifications in Korean
- **Business Communication:** Professional email notifications for password changes
- **Working Hours:** Password change notifications respect Korean business hours
- **Privacy Laws:** Complies with Korean Personal Information Protection Act

## Usage Examples

### Self-Update Password
```javascript
const updatePassword = async (currentPassword, newPassword) => {
  const response = await fetch('/v1/users/back-office/sales-managers/password', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${salesManagerToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      currentPassword: currentPassword,
      password: newPassword,
      confirmPassword: newPassword
    })
  });

  if (response.ok) {
    const result = await response.json();
    console.log('Password updated successfully');
    console.log('New session required:', result.securityInfo.newSessionRequired);
    return result;
  } else {
    const error = await response.json();
    console.error('Password update failed:', error.message);
    throw new Error(error.message);
  }
};
```

### Admin Password Reset
```javascript
const adminResetPassword = async (newPassword) => {
  const response = await fetch('/v1/users/back-office/sales-managers/password', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      password: newPassword,
      confirmPassword: newPassword
      // currentPassword not required for admin updates
    })
  });

  return await response.json();
};
```

### Password Strength Validation
```javascript
const validatePasswordStrength = (password) => {
  const requirements = {
    minLength: password.length >= 8,
    hasLowercase: /[a-z]/.test(password),
    hasNumbers: /\d/.test(password),
    hasSymbols: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)
  };

  const violations = [];
  if (!requirements.minLength) violations.push('At least 8 characters');
  if (!requirements.hasLowercase) violations.push('At least 1 lowercase letter');
  if (!requirements.hasNumbers) violations.push('At least 1 number');
  if (!requirements.hasSymbols) violations.push('At least 1 special character');

  return {
    isValid: violations.length === 0,
    violations: violations,
    strength: violations.length === 0 ? 'STRONG' : 'WEAK'
  };
};
```

## Security Best Practices

### For Sales Managers
- **Regular Updates:** Change password every 90 days
- **Unique Passwords:** Don't reuse passwords from other accounts
- **Strong Passwords:** Use a mix of characters, numbers, and symbols
- **Secure Storage:** Use password managers for complex passwords

### For Administrators
- **Policy Enforcement:** Regularly review and update password policies
- **Security Monitoring:** Monitor failed password change attempts
- **Account Reviews:** Regular reviews of sales manager account security
- **Incident Response:** Have procedures for compromised accounts

## Related APIs
- `GET /v1/users/back-office/sales-managers/reset-password/email` - Request password reset email
- `POST /v1/users/back-office/sales-managers/reset-password/email` - Send password reset email
- `GET /v1/users/back-office/sales-managers/profiles/detail` - Get sales manager profile
- `POST /v1/users/back-office/sales-managers/sign-in` - Sales manager authentication

## Important Security Notes

⚠️ **Session Invalidation:** All existing sessions are invalidated after password change. Users must sign in again.

⚠️ **Account Lockout:** Multiple failed password change attempts will temporarily lock the account.

🔒 **Password History:** System prevents reuse of recent passwords to maintain security.

💡 **Strong Passwords:** Encourage use of passphrases and password managers for better security.