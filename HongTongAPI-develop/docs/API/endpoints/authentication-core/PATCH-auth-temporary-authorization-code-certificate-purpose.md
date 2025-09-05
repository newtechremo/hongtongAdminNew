# PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}

## Overview

**Endpoint**: `PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}`  
**Authentication**: Health Status Check Guard (System Availability)  
**Authorization**: No JWT required - Public endpoint for SMS code verification  
**Rate Limiting**: Yes - Throttled via Redis-based CommonThrottlerGuard  
**Business Context**: SMS verification code validation for construction workforce authentication

## Business Context

This endpoint completes the mobile authentication flow by validating SMS verification codes sent to construction workers' phones. It serves as the second step in the two-factor authentication process, ensuring that only users with physical access to the registered mobile device can proceed with account creation or password reset operations.

### Key Business Functions
- **Code Verification**: Validates 5-digit SMS codes against stored authentication requests
- **Temporary Access Token Generation**: Issues JWT tokens for subsequent authenticated operations
- **Security Validation**: Ensures time-limited, single-use verification codes
- **Construction Worker Authentication**: Supports secure mobile access for field workers

## Technical Implementation

### Verification Process
1. **Code Validation**: Matches submitted code against database/Redis storage
2. **Expiration Check**: Ensures code hasn't exceeded 5-minute time limit
3. **Usage Verification**: Confirms code hasn't been previously used (certifiedAt field)
4. **Temporary Token Generation**: Creates JWT for immediate next-step authentication
5. **Code Invalidation**: Marks code as used to prevent replay attacks

### Security Mechanisms
- **Time-bound Validation**: Codes expire 5 minutes after generation
- **Single-use Enforcement**: Codes cannot be reused after successful verification
- **Phone Number Matching**: Code must match exact phone number from request step
- **Purpose Validation**: Ensures code purpose matches verification request

## Request Specification

### HTTP Method
`PATCH`

### URL Structure
```
/v1/auth-temporary-authorization-code/certificate/{purpose}
```

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `purpose` | `AUTHORIZATION_PURPOSE_ENUM` | Yes | Must match original code generation purpose |

#### Authorization Purpose Values

| Purpose | Value | Description | Business Use Case |
|---------|-------|-------------|-------------------|
| `SIGN_UP` | `"SIGN_UP"` | User registration verification | Complete new worker onboarding |
| `RESET_PASSWORD` | `"RESET_PASSWORD"` | Password reset verification | Authorize password change |

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Content-Type` | `string` | Yes | Must be `application/json` |
| `User-Agent` | `string` | Recommended | Client identification for audit trail |

### Request Body

```json
{
  "phone": "01012345678",
  "email": null,
  "code": "12345"
}
```

#### Request Body Schema

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `phone` | `string` | Optional* | Must match original request phone | Phone number that received the code |
| `email` | `string` | Optional* | Must match original request email | Email that received the code (not implemented) |
| `code` | `string` | Yes | 5-digit numeric string | Verification code received via SMS |

**Note**: Either `phone` or `email` must be provided, matching the method used in the original code request. Cannot provide both simultaneously.

## Response Specification

### Success Response (201 Created)

#### Response Headers
```
HTTP/1.1 201 Created
Content-Type: application/json
```

#### Response Body Structure

```json
{
  "latestCode": {
    "id": 123456,
    "uuid": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2024-01-15T09:30:00.000Z",
    "updatedAt": "2024-01-15T09:33:15.000Z",
    "phone": "01012345678",
    "email": null,
    "code": "12345",
    "purpose": "SIGN_UP",
    "certifiedAt": "2024-01-15T09:33:15.000Z",
    "expired": "2024-01-15T09:35:00.000Z"
  },
  "temporaryAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response Schema

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `latestCode` | `AuthTemporaryAuthorizationCode` | No | Updated authorization code with certification timestamp |
| `temporaryAccessToken` | `string` | No | JWT token for immediate authenticated operations |

##### AuthTemporaryAuthorizationCode Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Database primary key |
| `uuid` | `string` | Unique identifier for the authorization request |
| `createdAt` | `string` (ISO 8601) | Original creation timestamp |
| `updatedAt` | `string` (ISO 8601) | Last modification timestamp (certification time) |
| `phone` | `string` | Phone number that received verification code |
| `email` | `string` | Email address (null for SMS verification) |
| `code` | `string` | 5-digit verification code that was validated |
| `purpose` | `string` | Authentication purpose (SIGN_UP/RESET_PASSWORD) |
| `certifiedAt` | `string` (ISO 8601) | Verification completion timestamp |
| `expired` | `string` (ISO 8601) | Code expiration time |

##### Temporary Access Token

The `temporaryAccessToken` is a JWT with the following characteristics:
- **Algorithm**: HS256 (HMAC-SHA256)
- **Expiration**: 15 minutes from generation
- **Subject**: Temporary authentication for immediate next-step operations
- **Claims**: Contains phone number and purpose for context

### Error Responses

#### 400 Bad Request

**Invalid Request Format**
```json
{
  "statusCode": 400,
  "message": "Please enter only one method(email or phone) used to generate the authentication code",
  "error": "Bad Request"
}
```

**Missing or Invalid Code**
```json
{
  "statusCode": 400,
  "message": "Invalid verification code format",
  "error": "Bad Request"
}
```

**Common 400 Scenarios:**
- Both phone and email provided
- Missing verification code
- Invalid code format (not 5 digits)
- Purpose mismatch

#### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Verification code not found or expired",
  "error": "Not Found"
}
```

**Occurs when:**
- Code not found in database/Redis
- Code expired (>5 minutes old)
- Phone number doesn't match any pending codes

#### 410 Gone

```json
{
  "statusCode": 410,
  "message": "Verification code has already been used",
  "error": "Gone"
}
```

**Occurs when:**
- Code already used (certifiedAt is not null)
- Attempting to reuse a previously verified code

#### 429 Too Many Requests

```json
{
  "statusCode": 429,
  "message": "Too many verification attempts",
  "error": "Too Many Requests"
}
```

**Rate Limiting:**
- Per-phone number: 5 attempts per 15 minutes
- Per-IP: 20 attempts per hour
- Global: Redis-based throttling

#### 503 Service Unavailable

```json
{
  "statusCode": 503,
  "message": "System maintenance in progress",
  "error": "Service Unavailable"
}
```

## Security Implementation

### Code Verification Security
- **Exact Match Validation**: Code must match exactly (no partial matches)
- **Time Window Enforcement**: Strict 5-minute expiration checking
- **Single-use Protection**: Codes marked as used immediately after verification
- **Phone Number Binding**: Code tied to specific phone number

### Temporary Token Security
- **Short Expiration**: 15-minute lifetime prevents long-term exposure
- **Purpose-specific Claims**: Token contains original authentication purpose
- **Cryptographic Signing**: HMAC-SHA256 signature for integrity
- **Immediate Use Design**: Intended for next-step operations only

### Audit & Logging
- **Verification Attempts**: All attempts logged with outcome
- **Failed Attempts**: Detailed logging for security analysis
- **Success Events**: Audit trail for successful authentications
- **Rate Limit Events**: Monitoring for potential abuse

## Integration Examples

### JavaScript/TypeScript (Mobile App)
```typescript
interface CodeVerificationRequest {
  phone?: string;
  email?: string;
  code: string;
}

interface CodeVerificationResponse {
  latestCode: AuthTemporaryAuthorizationCode;
  temporaryAccessToken: string;
}

async function verifyAuthorizationCode(
  phone: string,
  code: string,
  purpose: 'SIGN_UP' | 'RESET_PASSWORD'
): Promise<CodeVerificationResponse> {
  const response = await fetch(`/v1/auth-temporary-authorization-code/certificate/${purpose}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      phone: phone,
      code: code
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Code verification failed: ${error.message}`);
  }

  return await response.json();
}

// Usage for sign-up verification
try {
  const result = await verifyAuthorizationCode('01012345678', '12345', 'SIGN_UP');
  
  // Store temporary token for next step
  sessionStorage.setItem('tempAuthToken', result.temporaryAccessToken);
  
  // Proceed to account creation
  console.log('Code verified, proceeding to registration');
  
} catch (error) {
  console.error('Code verification failed:', error);
  // Handle verification failure
}

// Usage for password reset verification
try {
  const result = await verifyAuthorizationCode('01012345678', '54321', 'RESET_PASSWORD');
  
  // Use temporary token for password reset
  const resetResponse = await fetch('/v1/users/reset-password', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${result.temporaryAccessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      newPassword: 'newSecurePassword123!'
    })
  });
  
} catch (error) {
  console.error('Password reset verification failed:', error);
}
```

### cURL Examples
```bash
# Verify code for user registration
curl -X PATCH "https://api.hongtong.co.kr/v1/auth-temporary-authorization-code/certificate/SIGN_UP" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "01012345678",
    "code": "12345"
  }'

# Verify code for password reset
curl -X PATCH "https://api.hongtong.co.kr/v1/auth-temporary-authorization-code/certificate/RESET_PASSWORD" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "01012345678",
    "code": "54321"
  }'
```

## Business Logic Flow

### Verification Process Flow
```
Mobile App → API Validation → Database Lookup → Code Verification → Token Generation → Response
     |            |               |                |                 |              |
Submit Code   Format Check   Find Code Record   Validate/Update   Create JWT   Return Token
```

### Sign-Up Completion Flow
```
Code Verification → Temporary Token → Account Creation → Full Authentication
        |               |                 |                    |
   PATCH /certificate  JWT Generated   POST /create-account  Login Flow
```

### Password Reset Flow
```
Code Verification → Temporary Token → Password Update → Login Redirect
        |               |                 |               |
   PATCH /certificate  JWT Generated   PATCH /reset-pwd  New Session
```

## Database Operations

### Code Verification Query
```sql
-- Find and validate authorization code
SELECT * FROM auth_temporary_authorization_codes 
WHERE phone = ? 
  AND purpose = ? 
  AND code = ? 
  AND expired > NOW() 
  AND certified_at IS NULL
  AND deleted_at IS NULL;
```

### Code Certification Update
```sql
-- Mark code as used
UPDATE auth_temporary_authorization_codes 
SET certified_at = NOW(), 
    updated_at = NOW()
WHERE uuid = ? 
  AND certified_at IS NULL;
```

### Redis Code Validation
```typescript
// Check Redis cache for additional validation
const redisKey = `authCode:${phone}:${purpose}`;
const cachedCode = await redisService.getData(redisKey);

if (cachedCode && cachedCode === submittedCode) {
  // Code valid, proceed with verification
  await redisService.deleteData(redisKey); // Invalidate
}
```

## Performance Considerations

### Database Optimization
- **Composite Index**: (phone, purpose, code) for fast lookup
- **Expiration Index**: Automatic cleanup of expired codes
- **Single Query Design**: One query for validation and update

### Redis Integration
- **Cache Validation**: Parallel Redis check for performance
- **Rate Limiting**: Redis-based attempt tracking
- **Code Invalidation**: Immediate cache removal after verification

### Response Time Targets
- **Database Query**: < 50ms for code lookup
- **JWT Generation**: < 10ms for token creation
- **Total Response**: < 200ms end-to-end

## Construction Industry Context

### Mobile Worker Experience
- **Field-Friendly**: Quick verification process for on-site workers
- **Network Resilience**: Handles poor connectivity conditions
- **Error Recovery**: Clear feedback for failed attempts
- **Multi-language Support**: Localized error messages

### Security for Construction Sites
- **Device-based Security**: Ensures physical device access
- **Time-sensitive Operations**: Rapid verification for urgent site access
- **Audit Requirements**: Complete verification tracking
- **Compliance Logging**: Regulatory audit trail maintenance

## Related Endpoints

### Pre-requisite Operations
- **Code Generation**: `POST /v1/auth-temporary-authorization-code/request-code/{purpose}`

### Follow-up Operations
- **Account Creation**: `POST /v1/users/create-account` (requires temporary token)
- **Password Reset**: `PATCH /v1/users/reset-password` (requires temporary token)
- **Profile Setup**: `POST /v1/users/profile-initialize` (requires temporary token)

### Supporting Infrastructure
- **Token Validation**: Internal JWT verification utilities
- **Rate Limiting**: Redis-based attempt tracking
- **Health Monitoring**: System availability validation

## Troubleshooting Guide

### Common Issues

**1. Code Not Found**
- **Symptom**: 404 Not Found error
- **Causes**: Expired code, wrong phone number, typo in code
- **Solution**: Request new code or verify phone number

**2. Code Already Used**
- **Symptom**: 410 Gone error
- **Cause**: Attempting to reuse verified code
- **Solution**: Request new code for additional operations

**3. Rate Limiting**
- **Symptom**: 429 Too Many Requests
- **Cause**: Multiple failed verification attempts
- **Solution**: Wait for rate limit reset or contact support

**4. Invalid Format**
- **Symptom**: 400 Bad Request
- **Cause**: Both phone and email provided, or invalid code format
- **Solution**: Use single contact method and 5-digit code

### Debugging Steps

1. **Verify Code Format**: Ensure exactly 5 digits
2. **Check Phone Match**: Phone must match original request
3. **Validate Timing**: Code must be within 5-minute window
4. **Monitor Rate Limits**: Check attempt counters
5. **Review Logs**: Use UUID from original request for tracing

---

**Last Updated**: 2024-08-26  
**API Version**: v1  
**Document Version**: 1.0  
**Contact**: HongTong Platform Team