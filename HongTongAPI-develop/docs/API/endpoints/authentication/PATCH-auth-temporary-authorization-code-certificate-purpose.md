# PATCH /v1/auth-temporary-authorization-code/certificate/{purpose} - Verify and Certify Authorization Code

## 1. Endpoint Overview

Verifies and certifies a temporary authorization code for user authentication processes, completing the two-step verification workflow. This API validates the provided verification code against the stored authorization record and issues a temporary access token upon successful verification. The endpoint supports multiple authentication purposes and provides secure token-based authentication for subsequent user registration or password reset operations.

**Key Features:**
- Authorization code verification and certification
- Temporary access token generation for secure subsequent operations
- Multi-purpose authentication support (sign-up completion, password reset)
- Code expiration validation and single-use enforcement
- Secure token generation with limited lifespan
- Mobile and email verification support (mobile primarily implemented)

## 2. HTTP Method & URL

```
PATCH /v1/auth-temporary-authorization-code/certificate/{purpose}
```

**Route Handler:** `AuthTemporaryAuthorizationCodeController.certificate()`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification

**Note:** This endpoint is publicly accessible for authentication purposes, requiring no JWT token.

### Purpose-Based Validation
| Purpose | Description | Verification Requirements |
|---------|-------------|--------------------------|
| `SIGN_UP` | Complete user registration | Valid code + phone/email match |
| `RESET_PASSWORD` | Authorize password reset | Valid code + existing user verification |

## 4. Request Parameters

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `purpose` | string | Yes | Authorization purpose: `SIGN_UP` or `RESET_PASSWORD` |

### Request Body
```typescript
interface UpdateAuthTemporaryAuthorizationCodeDto {
  phone?: string;      // Mobile phone number (for mobile verification)
  email?: string;      // Email address (for email verification)
  code: string;        // 6-digit verification code received via SMS/email
}
```

### Validation Rules
- **purpose:** Must be exactly 'SIGN_UP' or 'RESET_PASSWORD'
- **code:** Must be valid 6-digit numeric code
- **Single Method:** Either phone OR email required (not both)
- **Code Validity:** Code must not be expired and not previously used
- **Match Validation:** Phone/email must match the authorization code record

## 5. Request/Response Examples

### Request Example - Mobile Verification
```json
PATCH /v1/auth-temporary-authorization-code/certificate/SIGN_UP
Content-Type: application/json

{
  "phone": "01012345678",
  "code": "123456"
}
```

### Request Example - Email Verification (Future Implementation)
```json
PATCH /v1/auth-temporary-authorization-code/certificate/RESET_PASSWORD
Content-Type: application/json

{
  "email": "user@example.com",
  "code": "789012"
}
```

### Success Response (201 Created)
```json
{
  "latestCode": {
    "id": 12345,
    "uuid": "auth-550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T09:05:00Z",
    "phone": "01012345678",
    "email": null,
    "code": "123456",
    "purpose": "SIGN_UP",
    "certifiedAt": "2024-01-15T09:05:00Z",
    "expired": "2024-01-15T09:10:00Z"
  },
  "temporaryAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
}
```

### Error Response Examples

**400 Bad Request - Both Phone and Email Provided**
```json
{
  "statusCode": 400,
  "message": "Please enter only one method(email or phone) used to generate the authentication code"
}
```

**400 Bad Request - Invalid Code**
```json
{
  "statusCode": 400,
  "message": "Bad request. Invalid or expired authorization code."
}
```

**400 Bad Request - Code Already Used**
```json
{
  "statusCode": 400,
  "message": "Bad request. Authorization code has already been certified."
}
```

**404 Not Found - No Matching Authorization Code**
```json
{
  "statusCode": 404,
  "message": "Not found. No valid authorization code found for the provided credentials."
}
```

## 6. Business Logic

### Code Verification Process
1. **Input Validation:**
   - Verify exactly one authentication method provided (phone OR email)
   - Validate code format (6-digit numeric)
   - Check purpose parameter validity

2. **Code Lookup & Validation:**
   - Find authorization code matching phone/email and purpose
   - Verify code matches provided value
   - Check code has not expired
   - Ensure code has not been previously certified

3. **Certification Process:**
   - Mark authorization code as certified (set certifiedAt timestamp)
   - Generate temporary access token with limited lifespan
   - Return certified code details and temporary token

4. **Token Generation:**
   - Create JWT token with user verification context
   - Set appropriate expiration time (typically 1 hour)
   - Include necessary claims for subsequent operations

### Code States & Lifecycle
| State | Description | Allowed Actions |
|-------|-------------|-----------------|
| **Active** | Code generated, not yet used | Can be verified |
| **Certified** | Code successfully verified | Cannot be reused |
| **Expired** | Code past expiration time | Cannot be verified |
| **Invalid** | Incorrect code provided | Verification fails |

### Temporary Access Token
- **Purpose:** Authorize user registration completion or password reset
- **Lifespan:** 1 hour (configurable)
- **Claims:** User verification context, purpose, timestamps
- **Usage:** Required for completing authentication workflows

## 7. Error Handling

### HTTP Status Codes
- **201 Created** - Code verified and certified successfully
- **400 Bad Request** - Invalid request format, multiple methods, or invalid code
- **401 Unauthorized** - Code verification failed
- **404 Not Found** - No matching authorization code found
- **408 Request Timeout** - Verification process timeout
- **410 Gone** - Authorization code expired
- **429 Too Many Requests** - Rate limiting exceeded
- **500 Internal Server Error** - Server-side processing error
- **503 Service Unavailable** - Temporary service disruption

### Verification Error Scenarios
1. **Multiple Methods:** Both phone and email provided in request
2. **Code Mismatch:** Provided code doesn't match stored code
3. **Code Expired:** Current time exceeds code expiration time
4. **Code Already Used:** Code has certifiedAt timestamp set
5. **No Code Found:** No authorization code exists for provided credentials

## 8. Database Operations

### Code Verification Transaction
```sql
BEGIN TRANSACTION;

-- Find and validate authorization code
SELECT id, uuid, code, certified_at, expired, phone, email, purpose
FROM auth_temporary_authorization_codes 
WHERE (phone = ? OR email = ?) 
  AND purpose = ? 
  AND expired > NOW()
  AND certified_at IS NULL
FOR UPDATE;

-- Verify code matches
IF provided_code != stored_code THEN
  ROLLBACK;
  THROW 'Invalid authorization code';
END IF;

-- Mark as certified
UPDATE auth_temporary_authorization_codes 
SET certified_at = NOW(), updated_at = NOW()
WHERE id = ?;

-- Generate temporary access token (application logic)

COMMIT;
```

### Database Schema Impact
```sql
-- Authorization code table structure
CREATE TABLE auth_temporary_authorization_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  code VARCHAR(10) NOT NULL,
  purpose ENUM('SIGN_UP', 'RESET_PASSWORD') NOT NULL,
  certified_at TIMESTAMP NULL,        -- Set upon successful verification
  expired TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone_purpose (phone, purpose),
  INDEX idx_email_purpose (email, purpose),
  INDEX idx_code_expired (code, expired),
  INDEX idx_certified_at (certified_at)
);
```

## 9. Integration Points

### Internal Service Dependencies
- **AuthTemporaryAuthorizationCodeService** - Core code verification logic
- **JWT Token Service** - Temporary access token generation
- **Users Service** - User context validation for password reset flows

### External System Integrations
- **Redis** - Rate limiting and temporary token storage
- **Database** - Authorization code lookup and certification
- **Logging Service** - Verification attempt logging for security monitoring

### Downstream Workflow Integration
- **User Registration:** Temporary token used for completing sign-up process
- **Password Reset:** Temporary token authorizes password change operations
- **Mobile Applications:** Token handling for mobile authentication flows

## 10. Performance Considerations

### Optimization Strategies
- **Database Indexing:** Composite indexes on (phone/email, purpose, expired, certified_at)
- **Connection Pooling:** Efficient database connection utilization
- **Token Caching:** Redis storage for temporary access tokens
- **Query Optimization:** Single query for code lookup and validation

### Performance Metrics
- **Target Response Time:** < 500ms for code verification
- **Database Query Time:** < 100ms for code lookup
- **Token Generation:** < 50ms for JWT creation
- **Concurrent Verifications:** Supports 200+ simultaneous operations

### Scalability Considerations
- **Stateless Design:** Service instances can handle requests independently
- **Database Scaling:** Read replicas for code lookup operations
- **Token Distribution:** Redis cluster for high-availability token storage

## 11. Security & Compliance

### Code Verification Security
- **Single Use Enforcement:** Codes cannot be reused after certification
- **Expiration Validation:** Strict time-based code invalidation
- **Rate Limiting:** Protection against brute force verification attempts
- **Audit Logging:** Complete trail of verification attempts

### Token Security
- **Short Lifespan:** Temporary tokens expire within 1 hour
- **Purpose-Specific:** Tokens limited to specific authentication purpose
- **Secure Generation:** Cryptographically secure JWT signing
- **No Sensitive Data:** Tokens contain minimal user information

### Privacy & Data Protection
- **Data Minimization:** Only necessary information stored and transmitted
- **PII Protection:** Phone numbers and emails handled securely
- **Consent Compliance:** User consent for verification and token generation
- **Right to Deletion:** Certified codes eligible for deletion after use

### Compliance Standards
- **Authentication Standards:** Industry-standard two-factor authentication
- **Data Retention:** Appropriate retention periods for verification records
- **Audit Requirements:** Comprehensive logging for compliance reporting
- **Financial Regulations:** KYC compliance for financial service integrations