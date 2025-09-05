# POST /v1/auth-temporary-authorization-code/request-code/{purpose} - Request Temporary Authorization Code

## 1. Endpoint Overview

Requests a temporary authorization code for user authentication purposes, primarily for mobile phone verification during user registration and password reset processes. This API generates secure, time-limited verification codes sent via SMS to validate user identity and enable secure account operations. The system supports multiple authorization purposes with different business logic flows based on user existence and account state.

**Key Features:**
- Mobile phone verification code generation and SMS delivery
- Multi-purpose authorization support (sign-up, password reset)
- User existence validation with appropriate response handling
- Secure code generation with expiration management
- Rate limiting and abuse prevention mechanisms
- Locale-specific mobile phone validation

## 2. HTTP Method & URL

```
POST /v1/auth-temporary-authorization-code/request-code/{purpose}
```

**Route Handler:** `AuthTemporaryAuthorizationCodeController.create()`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification

**Note:** This endpoint is publicly accessible for authentication purposes, requiring no JWT token.

### Purpose-Based Access Control
| Purpose | Description | User State Requirements |
|---------|-------------|------------------------|
| `SIGN_UP` | User registration verification | Any state, new users allowed |
| `RESET_PASSWORD` | Password reset verification | Existing users only, not NEED_PASSWORD_SET state |

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `purpose` | string | Yes | Authorization purpose: `SIGN_UP` or `RESET_PASSWORD` |

### Request Body
```typescript
interface CreateAuthTemporaryAuthorizationCodeDto {
  locale: string;      // Mobile phone locale (e.g., 'ko-KR', 'en-US')
  phone?: string;      // Mobile phone number (required for mobile verification)
  email?: string;      // Email address (currently not implemented)
}
```

### Purpose Values
```typescript
enum AUTHORIZATION_PURPOSE_ENUM {
  SIGN_UP = 'SIGN_UP',           // User registration phone verification
  RESET_PASSWORD = 'RESET_PASSWORD'  // Password reset phone verification
}
```

### Validation Rules
- **purpose:** Must be exactly 'SIGN_UP' or 'RESET_PASSWORD'
- **locale:** Must be valid mobile phone locale from supported list
- **phone:** Must be valid mobile phone number for specified locale
- **email:** Currently not supported (mobile verification only)
- **Single Method:** Only phone verification is currently supported

### Supported Locales
```typescript
type MobilePhoneLocale = 
  | 'ko-KR'    // South Korea
  | 'en-US'    // United States
  | 'en-GB'    // United Kingdom
  | 'ja-JP'    // Japan
  | 'zh-CN'    // China
  // ... and many more international locales
```

## 5. Request/Response Examples

### Request Example - Sign Up Verification
```json
POST /v1/auth-temporary-authorization-code/request-code/SIGN_UP
Content-Type: application/json

{
  "locale": "ko-KR",
  "phone": "01012345678"
}
```

### Request Example - Password Reset Verification
```json
POST /v1/auth-temporary-authorization-code/request-code/RESET_PASSWORD
Content-Type: application/json

{
  "locale": "en-US",
  "phone": "+1234567890"
}
```

### Success Response (201 Created) - New User (Sign Up)
```json
{
  "authorizationCode": {
    "id": 12345,
    "uuid": "auth-550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T09:00:00Z",
    "phone": "01012345678",
    "email": null,
    "code": "123456",
    "purpose": "SIGN_UP",
    "certifiedAt": null,
    "expired": "2024-01-15T09:10:00Z"
  },
  "user": null
}
```

### Success Response (201 Created) - Existing User (Password Reset)
```json
{
  "authorizationCode": null,
  "user": {
    "uuid": "user-789e0123-e45b-67c8-d901-234567890abc",
    "phone": "01012345678",
    "state": "ACTIVE"
  }
}
```

### Error Response Examples

**400 Bad Request - Invalid Phone Number**
```json
{
  "statusCode": 400,
  "message": "Bad request. phone(01012345678) must be a valid mobile phone number from ko-KR"
}
```

**400 Bad Request - Invalid Purpose**
```json
{
  "statusCode": 400,
  "message": "Bad request. INVALID_PURPOSE is invalid"
}
```

**403 Forbidden - Password Reset for NEED_PASSWORD_SET User**
```json
{
  "statusCode": 403,
  "message": "Forbidden. Cannot reset password for user in NEED_PASSWORD_SET state."
}
```

**404 Not Found - Password Reset for Non-existent User**
```json
{
  "statusCode": 404,
  "message": "Not found. No user found with specified phone number."
}
```

## 6. Business Logic

### Authorization Code Request Flow

#### SIGN_UP Purpose:
1. **User Lookup:** Check if user exists with provided phone number
2. **Response Logic:**
   - **User Exists:** Return user information, no authorization code
   - **User Not Exists:** Generate and send authorization code via SMS
3. **SMS Delivery:** Send verification code to provided phone number
4. **Code Storage:** Store authorization code with 10-minute expiration

#### RESET_PASSWORD Purpose:
1. **User Validation:** Verify user exists with provided phone number
2. **State Check:** Ensure user state is not 'NEED_PASSWORD_SET'
3. **Error Handling:**
   - **No User:** Return 404 NotFoundException
   - **NEED_PASSWORD_SET State:** Return 403 ForbiddenException
4. **Code Generation:** Generate and send authorization code via SMS
5. **Code Storage:** Store authorization code with expiration

### Code Generation & Security
- **Code Format:** 6-digit numeric code
- **Expiration:** 10 minutes from generation time
- **Uniqueness:** Codes are unique per phone number and purpose
- **Rate Limiting:** Prevents abuse through request throttling

### SMS Integration
- **Service Provider:** SENS (Naver Cloud Platform SMS service)
- **Message Format:** Verification code delivery with service branding
- **Delivery Confirmation:** SMS delivery status tracking
- **International Support:** Multi-locale SMS delivery capability

## 7. Error Handling

### HTTP Status Codes
- **201 Created** - Authorization code requested successfully
- **400 Bad Request** - Invalid phone number, locale, or purpose
- **401 Unauthorized** - System authentication failure
- **403 Forbidden** - Password reset forbidden for user state
- **404 Not Found** - User not found for password reset
- **408 Request Timeout** - SMS delivery timeout
- **409 Conflict** - Code already exists and not expired
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - SMS service temporarily unavailable

### Business Logic Error Scenarios
1. **Invalid Phone Format:** Phone number doesn't match locale pattern
2. **Unsupported Locale:** Provided locale not in supported list
3. **User State Conflict:** RESET_PASSWORD for NEED_PASSWORD_SET user
4. **SMS Delivery Failure:** External SMS service unavailable
5. **Rate Limit Exceeded:** Too many requests from same phone number

## 8. Database Operations

### Authorization Code Storage
```sql
-- Check existing user
SELECT uuid, phone, state FROM users WHERE phone = ?;

-- Create authorization code (if needed)
INSERT INTO auth_temporary_authorization_codes 
(uuid, phone, code, purpose, expired, created_at, updated_at)
VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), NOW(), NOW());
```

### Database Schema
```sql
CREATE TABLE auth_temporary_authorization_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  code VARCHAR(10) NOT NULL,
  purpose ENUM('SIGN_UP', 'RESET_PASSWORD') NOT NULL,
  certified_at TIMESTAMP NULL,
  expired TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone_purpose (phone, purpose),
  INDEX idx_code_expired (code, expired)
);
```

## 9. Integration Points

### Internal Service Dependencies
- **AuthTemporaryAuthorizationCodeService** - Core authorization code management
- **UsersService** - User existence validation and state checking
- **SMS Service (SENS)** - External SMS delivery for verification codes

### External System Integrations
- **SENS V2 API** - Naver Cloud Platform SMS service
- **Redis** - Rate limiting and temporary data storage
- **Database** - Authorization code persistence and user lookup

### Mobile Application Integration
- **Code Reception:** Mobile apps receive SMS codes automatically
- **Code Input:** Users input received codes for verification
- **Timeout Handling:** Mobile apps handle code expiration gracefully

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:** Indexes on (phone, purpose) and (code, expired)
- **Connection Pooling:** Efficient database connection management
- **SMS Queue:** Asynchronous SMS delivery to prevent blocking
- **Cache Utilization:** Redis caching for rate limiting data

### Performance Metrics
- **Target Response Time:** < 2 seconds including SMS delivery
- **SMS Delivery Time:** < 30 seconds for most regions
- **Concurrent Requests:** Supports 100+ simultaneous code requests
- **Code Generation:** < 50ms for secure random code generation

### Scalability Considerations
- **Horizontal Scaling:** Stateless service design supports multiple instances
- **SMS Service Scaling:** External SMS service handles delivery scaling
- **Database Scaling:** Read replicas for user lookup operations

## 11. Security & Compliance

### Code Security
- **Cryptographically Secure Random:** Code generation using secure random methods
- **Limited Lifespan:** 10-minute expiration prevents extended exposure
- **Single Use:** Codes become invalid after successful verification
- **Rate Limiting:** Prevents brute force and spam attacks

### Privacy Protection
- **Phone Number Masking:** Phone numbers partially masked in logs
- **Data Retention:** Authorization codes deleted after expiration
- **GDPR Compliance:** User consent for SMS delivery and data processing
- **PII Protection:** Personal information handled according to privacy regulations

### Abuse Prevention
- **Rate Limiting:** Maximum requests per phone number per time window
- **IP-based Throttling:** Additional protection based on request origin
- **Pattern Detection:** Monitoring for suspicious request patterns
- **Blacklist Management:** Blocking known malicious phone numbers

### Compliance Standards
- **Telecommunications Regulations:** SMS delivery compliance with local laws
- **Data Protection:** User data handling according to GDPR and local privacy laws
- **Financial Regulations:** KYC compliance for financial service users
- **Construction Industry:** Compliance with construction worker verification requirements