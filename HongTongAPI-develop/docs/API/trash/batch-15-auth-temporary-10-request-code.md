# Critical Authentication for User Onboarding API

**POST** `/v1/auth-temporary-authorization-code/request-code/{purpose}`

## Overview

**MEDIUM-HIGH PRIORITY SUPPORTING SYSTEMS** - This API provides critical authentication services for user onboarding and account security through temporary authorization codes. It enables secure user registration and password reset processes essential for construction industry workforce management and system access control.

## Business Context

### System Priority Classification
- **Priority Level**: MEDIUM-HIGH - Supporting Systems
- **Response Time**: Real-time (immediate code generation and SMS delivery)
- **Impact**: User authentication and system access control
- **Regulatory Compliance**: User identity verification and security requirements
- **Integration**: User management systems, SMS services, authentication workflows

### Authentication Workflow Types
| Purpose | Description | Use Case | Security Level |
|---------|-------------|----------|----------------|
| **SIGN_UP** | User registration verification | New worker onboarding | Standard verification |
| **RESET_PASSWORD** | Password reset verification | Account recovery | Enhanced verification |

### Critical Authentication Process
1. **Purpose Validation**: Validates authentication purpose and user eligibility
2. **Phone Number Verification**: Validates mobile phone numbers for SMS delivery
3. **User Existence Check**: Determines if user exists and handles registration/reset logic
4. **Code Generation**: Creates secure temporary authorization codes
5. **SMS Delivery**: Sends verification codes via SMS to mobile devices
6. **Response Handling**: Returns appropriate user information or authorization code details

## Authentication & Authorization

### Authentication
- **Type**: No authentication required for this endpoint
- **Guard**: `HealthStatusCheckGuard` only
- **Accessibility**: Public endpoint for user authentication initiation

### Security Requirements
- **Health Check**: Must pass system health validation
- **Rate Limiting**: Standard API rate limiting applies
- **Phone Validation**: Mobile phone number format validation required
- **Purpose Validation**: Only approved authentication purposes accepted

### Access Control
- Public endpoint designed for user authentication initiation
- No JWT authentication required for code generation
- System health validation ensures service availability
- Input validation prevents abuse and ensures data integrity

## Request Specification

### URL Parameters
```typescript
{
  purpose: AUTHORIZATION_PURPOSE_ENUM;   // Authentication purpose type
}
```

### Authorization Purpose Types
```typescript
AUTHORIZATION_PURPOSE_ENUM = {
  SIGN_UP: "SIGN_UP",              // User registration phone verification
  RESET_PASSWORD: "RESET_PASSWORD"  // Password reset phone verification
}
```

### Request Body
```typescript
{
  phone: string;                   // Mobile phone number for SMS verification
  locale: string;                  // Phone number locale for validation (e.g., "ko-KR")
}
```

### Phone Number Requirements
- **Format**: Valid mobile phone number format
- **Locale Support**: International phone number validation
- **Examples**:
  - Korean: `"010-1234-5678"` or `"+821012345678"`
  - US: `"+1-555-123-4567"`
- **Validation**: Uses class-validator `isMobilePhone` with strictMode: false

### Purpose-Specific Validation
```typescript
// SIGN_UP Purpose
// - No restrictions on user existence
// - Creates authorization code for any valid phone number

// RESET_PASSWORD Purpose  
// - User must exist for the phone number
// - User must not be in NEED_PASSWORD_SET state
// - Throws NotFoundException if user doesn't exist
// - Throws ForbiddenException if user needs initial password setup
```

## Response Specification

### Success Response (201)

#### User Exists (Registration)
```typescript
{
  user: {
    uuid: string;                  // User UUID
    phone: string;                 // User phone number
    email?: string;                // User email (if available)
    profile: {
      name: string;                // User full name
      // Additional profile fields...
    };
    state: USER_STATE;             // User account state
    // Additional user fields...
  };
  authorizationCode: null;         // No code sent when user exists
}
```

#### User Does Not Exist (New Registration)
```typescript
{
  user: null;                      // No existing user
  authorizationCode: {
    uuid: string;                  // Authorization code UUID
    phone: string;                 // Phone number where code was sent
    purpose: AUTHORIZATION_PURPOSE_ENUM; // Purpose of verification
    code: string;                  // The verification code (in development/testing)
    expiresAt: Date;               // Code expiration timestamp
    isVerified: boolean;           // Verification status (false initially)
    createdAt: Date;               // Code creation timestamp
    // Production: code field may be omitted for security
  };
}
```

### Error Responses

#### 400 Bad Request - Invalid Phone Number
```json
{
  "message": "Bad request. phone(010-invalid) must be a valid mobile phone number from ko-KR",
  "statusCode": 400
}
```

#### 400 Bad Request - Invalid Purpose
```json
{
  "message": "Bad request. INVALID_PURPOSE is invalid",
  "statusCode": 400
}
```

#### 404 Not Found - User Not Found (Reset Password)
```json
{
  "message": "NOT_FOUND user not found for password reset",
  "statusCode": 404
}
```

#### 403 Forbidden - User Needs Password Setup
```json
{
  "message": "FORBIDDEN user needs initial password setup",
  "statusCode": 403
}
```

## Technical Implementation

### Purpose-Based Processing

1. **SIGN_UP Purpose Handling**
   ```typescript
   // Registration flow - supports both new and existing users
   const handleSignUpPurpose = async (phoneData) => {
     // 1. Check if user exists with phone number
     const existingUser = await findUserByPhone(phoneData.phone);
     
     if (existingUser) {
       // Return existing user, no SMS sent
       return {
         user: existingUser,
         authorizationCode: null
       };
     } else {
       // Generate and send verification code
       const authCode = await generateAuthorizationCode(phoneData, 'SIGN_UP');
       await sendSMSVerificationCode(phoneData.phone, authCode.code);
       
       return {
         user: null,
         authorizationCode: authCode
       };
     }
   };
   ```

2. **RESET_PASSWORD Purpose Handling**
   ```typescript
   // Password reset flow - requires existing user
   const handleResetPasswordPurpose = async (phoneData) => {
     // 1. Verify user exists
     const user = await findUserByPhone(phoneData.phone);
     if (!user) {
       throw new NotFoundException('User not found for password reset');
     }
     
     // 2. Check user state - cannot reset if needs initial setup
     if (user.state === USER_STATE.NEED_PASSWORD_SET) {
       throw new ForbiddenException('User needs initial password setup');
     }
     
     // 3. Generate and send reset code
     const authCode = await generateAuthorizationCode(phoneData, 'RESET_PASSWORD');
     await sendSMSVerificationCode(phoneData.phone, authCode.code);
     
     return {
       user: null,
       authorizationCode: authCode
     };
   };
   ```

### Phone Number Validation
```typescript
// Comprehensive phone validation
const validatePhoneNumber = (phone, locale) => {
  // Use class-validator for mobile phone validation
  const isValid = isMobilePhone(phone, locale, { strictMode: false });
  
  if (!isValid) {
    throw new BadRequestException(
      `phone(${phone}) must be a valid mobile phone number from ${locale}`
    );
  }
  
  // Additional formatting and standardization
  const standardizedPhone = standardizePhoneFormat(phone, locale);
  return standardizedPhone;
};

// Phone number standardization examples
const standardizePhoneFormat = (phone, locale) => {
  switch (locale) {
    case 'ko-KR':
      // Convert to standard Korean format
      return phone.replace(/^(\+82|82)/, '0').replace(/[^0-9]/g, '');
    case 'en-US':
      // Convert to standard US format
      return phone.replace(/[^0-9]/g, '').replace(/^1/, '+1');
    default:
      return phone;
  }
};
```

### Authorization Code Generation
```typescript
// Secure code generation and management
const generateAuthorizationCode = async (phoneData, purpose) => {
  // Generate secure 6-digit verification code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Set expiration time (typically 5-10 minutes)
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 10);
  
  // Create authorization code record
  const authCodeRecord = {
    uuid: generateUUID(),
    phone: phoneData.phone,
    purpose: purpose,
    code: code,
    expiresAt: expiresAt,
    isVerified: false,
    createdAt: new Date()
  };
  
  // Store in database
  await saveAuthorizationCode(authCodeRecord);
  
  return authCodeRecord;
};
```

### SMS Integration
```typescript
// SMS delivery through external service
const sendSMSVerificationCode = async (phoneNumber, code) => {
  const smsMessage = {
    to: phoneNumber,
    message: `[홍통] 인증번호: ${code}. 10분 이내에 입력해주세요.`,
    type: 'VERIFICATION',
    templateId: 'AUTH_CODE_TEMPLATE'
  };
  
  try {
    const result = await smsService.sendMessage(smsMessage);
    
    // Log SMS delivery for audit
    await logSMSDelivery({
      phoneNumber: phoneNumber,
      messageId: result.messageId,
      status: result.status,
      timestamp: new Date()
    });
    
    return result;
  } catch (error) {
    console.error('SMS delivery failed:', error);
    throw new InternalServerErrorException('Failed to send verification code');
  }
};
```

## User Management Integration

### Registration Flow Integration
```typescript
// Integration with user registration system
const integrateWithRegistrationFlow = async (phoneNumber, purpose) => {
  if (purpose === 'SIGN_UP') {
    // Check for pending registrations
    const pendingRegistration = await findPendingRegistration(phoneNumber);
    
    if (pendingRegistration) {
      // Resume existing registration flow
      return {
        resumeRegistration: true,
        registrationData: pendingRegistration
      };
    }
    
    // Start new registration flow
    return {
      startNewRegistration: true,
      phoneNumber: phoneNumber
    };
  }
};
```

### User State Management
```typescript
// User state validation for different purposes
const validateUserStateForPurpose = (user, purpose) => {
  const stateValidation = {
    validStates: [],
    invalidStates: [],
    errorMessage: null
  };
  
  switch (purpose) {
    case 'SIGN_UP':
      // Sign up allows any state or no user
      stateValidation.validStates = Object.values(USER_STATE);
      break;
      
    case 'RESET_PASSWORD':
      // Password reset requires active user
      stateValidation.validStates = [
        USER_STATE.ACTIVE,
        USER_STATE.INACTIVE,
        USER_STATE.SUSPENDED
      ];
      stateValidation.invalidStates = [USER_STATE.NEED_PASSWORD_SET];
      stateValidation.errorMessage = 'User needs initial password setup';
      break;
  }
  
  if (user && stateValidation.invalidStates.includes(user.state)) {
    throw new ForbiddenException(stateValidation.errorMessage);
  }
  
  return true;
};
```

## Security Protocols

### Rate Limiting and Abuse Prevention
```typescript
// Implement rate limiting for code generation
const rateLimitCodeGeneration = async (phoneNumber) => {
  const attempts = await getRecentCodeAttempts(phoneNumber, '1 hour');
  
  if (attempts.length >= 5) {
    throw new TooManyRequestsException(
      'Too many verification attempts. Please try again later.'
    );
  }
  
  const recentAttempt = attempts.find(attempt => 
    Date.now() - attempt.createdAt.getTime() < 60000 // 1 minute
  );
  
  if (recentAttempt) {
    throw new BadRequestException(
      'Please wait before requesting another code'
    );
  }
};
```

### Code Security Management
```typescript
// Security measures for authorization codes
const secureCodeManagement = {
  // Code expiration
  codeExpiryMinutes: 10,
  
  // Maximum verification attempts
  maxVerificationAttempts: 3,
  
  // Code cleanup
  cleanupExpiredCodes: async () => {
    await deleteExpiredAuthorizationCodes();
  },
  
  // Security logging
  logSecurityEvent: async (event, phoneNumber, purpose) => {
    await securityLogger.log({
      event: event,
      phoneNumber: hashPhoneNumber(phoneNumber), // Hash for privacy
      purpose: purpose,
      timestamp: new Date(),
      ipAddress: getClientIP()
    });
  }
};
```

## Integration Requirements

### Prerequisites
1. **SMS Service**: Functional SMS delivery service for verification codes
2. **User Management**: Integration with user registration and authentication systems
3. **Database Access**: Storage for authorization codes and user lookup
4. **Phone Validation**: International phone number validation capabilities
5. **Security Logging**: Audit trail for authentication attempts

### Related APIs
- **Code Verification**: `PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}`
- **User Registration**: User creation APIs after successful verification
- **Password Reset**: Password update APIs after successful reset verification
- **User Lookup**: User search and validation APIs

### External Dependencies
- **SMS Gateway**: External SMS service for verification code delivery
- **Phone Validation**: International phone number format validation
- **User Database**: User account storage and lookup
- **Security Systems**: Rate limiting, audit logging, and abuse prevention
- **Configuration**: Locale settings, SMS templates, security parameters

## Code Examples

### User Registration Code Request
```typescript
const requestRegistrationCode = async (phoneNumber) => {
  const response = await fetch('/v1/auth-temporary-authorization-code/request-code/SIGN_UP', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      phone: phoneNumber,
      locale: 'ko-KR'
    })
  });
  
  const result = await response.json();
  
  if (response.ok) {
    if (result.user) {
      console.log("USER ALREADY EXISTS", {
        userUUID: result.user.uuid,
        userName: result.user.profile.name,
        phone: result.user.phone
      });
      
      // Handle existing user flow
      return { userExists: true, user: result.user };
    } else {
      console.log("VERIFICATION CODE SENT", {
        phone: phoneNumber,
        codeUUID: result.authorizationCode.uuid,
        expiresAt: result.authorizationCode.expiresAt
      });
      
      // Proceed with code verification
      return { 
        userExists: false, 
        authorizationCode: result.authorizationCode 
      };
    }
  } else {
    console.error("CODE REQUEST FAILED:", result.message);
    throw new Error(result.message);
  }
};
```

### Password Reset Code Request
```typescript
const requestPasswordResetCode = async (phoneNumber) => {
  try {
    const response = await fetch('/v1/auth-temporary-authorization-code/request-code/RESET_PASSWORD', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: phoneNumber,
        locale: 'ko-KR'
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log("PASSWORD RESET CODE SENT", {
        phone: phoneNumber,
        codeUUID: result.authorizationCode.uuid,
        expiresAt: result.authorizationCode.expiresAt
      });
      
      return result.authorizationCode;
    } else {
      // Handle specific error cases
      switch (response.status) {
        case 404:
          console.error("USER NOT FOUND for password reset");
          throw new Error("No account found with this phone number");
        case 403:
          console.error("USER NEEDS INITIAL PASSWORD SETUP");
          throw new Error("Account requires initial password setup");
        default:
          console.error("PASSWORD RESET REQUEST FAILED:", result.message);
          throw new Error(result.message);
      }
    }
  } catch (error) {
    console.error("Password reset request error:", error);
    throw error;
  }
};
```

### Multi-Purpose Authentication Handler
```typescript
const handleAuthenticationRequest = async (phoneNumber, purpose) => {
  const authRequest = {
    phone: phoneNumber,
    locale: 'ko-KR'
  };
  
  console.log(`INITIATING ${purpose} AUTHENTICATION`, { phone: phoneNumber });
  
  try {
    const response = await fetch(`/v1/auth-temporary-authorization-code/request-code/${purpose}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(authRequest)
    });
    
    const result = await response.json();
    
    if (response.ok) {
      const authResult = {
        purpose: purpose,
        phone: phoneNumber,
        timestamp: new Date(),
        success: true
      };
      
      if (result.user) {
        // Existing user flow
        authResult.userExists = true;
        authResult.user = result.user;
        
        console.log(`${purpose} - EXISTING USER DETECTED`, {
          userUUID: result.user.uuid,
          userName: result.user.profile.name
        });
      } else {
        // New verification code flow
        authResult.userExists = false;
        authResult.authorizationCode = result.authorizationCode;
        
        console.log(`${purpose} - VERIFICATION CODE SENT`, {
          codeUUID: result.authorizationCode.uuid,
          expiresIn: Math.floor(
            (new Date(result.authorizationCode.expiresAt) - new Date()) / 60000
          ) + ' minutes'
        });
      }
      
      return authResult;
    } else {
      console.error(`${purpose} REQUEST FAILED:`, result.message);
      throw new Error(`${purpose} request failed: ${result.message}`);
    }
  } catch (error) {
    console.error(`${purpose} authentication error:`, error);
    throw error;
  }
};

// Usage examples
const handleUserRegistration = async (phone) => {
  return await handleAuthenticationRequest(phone, 'SIGN_UP');
};

const handlePasswordReset = async (phone) => {
  return await handleAuthenticationRequest(phone, 'RESET_PASSWORD');
};
```

## Security Considerations

### Input Validation
- **Phone Format**: Strict mobile phone number validation with locale support
- **Purpose Validation**: Only approved authentication purposes accepted
- **Rate Limiting**: Protection against verification code abuse
- **Input Sanitization**: Prevention of injection attacks through phone number input

### Privacy Protection
- **Code Security**: Temporary authorization codes with short expiration times
- **Phone Privacy**: Secure handling of phone numbers with minimal logging
- **User Data**: Limited user information exposure in responses
- **Audit Trails**: Secure logging without exposing sensitive information

### Anti-Abuse Measures
- **Rate Limiting**: Maximum code generation attempts per phone number
- **Time Delays**: Minimum intervals between code generation requests
- **Code Expiration**: Short-lived verification codes (10 minutes)
- **Attempt Limiting**: Maximum verification attempts per code

This API provides essential authentication initiation capabilities for user onboarding and account security, enabling secure access to construction industry workforce management systems through mobile phone verification.