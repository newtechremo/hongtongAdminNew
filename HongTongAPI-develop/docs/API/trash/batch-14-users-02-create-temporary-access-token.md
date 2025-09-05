# Temporary Access Token Creation API

**API Endpoint**: `POST /v1/users/create-temporary-access-token`  
**API Name**: Temporary access token generation  
**Category**: User Management Advanced  
**Priority**: High  
**Last Updated**: 2025-08-22

## Overview

Creates temporary access tokens for users based on phone number identification. This API enables secure temporary authentication for specific scenarios such as account verification, password reset workflows, or limited-time access grants without full authentication.

## Authentication & Authorization

- **Authentication Required**: No (Public endpoint with health check)
- **Authentication Method**: None for this endpoint
- **Guards Applied**: 
  - `HealthStatusCheckGuard` - System health verification

## Request Specification

### HTTP Method
```
POST
```

### Route Pattern
```
/v1/users/create-temporary-access-token
```

### Request Headers

| Header | Type | Required | Description |
|--------|------|----------|-------------|
| `Content-Type` | string | Yes | Must be `application/json` |

### Request Body

```typescript
{
  phone: string;                    // User's phone number (ID)
}
```

#### Field Descriptions

- **phone** (required): User's phone number serving as their unique identifier in the system

### Field Validation

- **phone**: 
  - Type: String
  - Required: Yes
  - Format: Valid phone number format
  - Usage: Primary identifier for user lookup

## Response Specification

### Success Response (201 Created)

```typescript
{
  temporaryAccessToken: string;     // Generated temporary access token
  expiresAt: string;               // ISO timestamp when token expires
  phoneNumber: string;             // Phone number associated with token
  tokenType: "temporary";          // Token type identifier
  issuedAt: string;               // ISO timestamp when token was created
}
```

#### Response Field Details

- **temporaryAccessToken**: JWT or custom token format for temporary access
- **expiresAt**: Token expiration timestamp (typically short-lived, 15-30 minutes)
- **phoneNumber**: Associated phone number for verification
- **tokenType**: Always "temporary" to distinguish from regular access tokens
- **issuedAt**: Token creation timestamp for audit purposes

### Error Responses

#### 400 Bad Request
```typescript
{
  statusCode: 400;
  message: string;                 // Specific validation error
  error: "Bad Request";
}
```

**Common Causes:**
- Invalid phone number format
- Missing required phone parameter
- Phone number validation failure

#### 401 Unauthorized
```typescript
{
  statusCode: 401;
  message: string;
  error: "Unauthorized";
}
```

#### 403 Forbidden
```typescript
{
  statusCode: 403;
  message: string;
  error: "Forbidden";
}
```

#### 404 Not Found
```typescript
{
  statusCode: 404;
  message: string;
  error: "Not Found";
}
```

**Common Causes:**
- Phone number not found in user database
- User account not active or accessible

#### 409 Conflict
```typescript
{
  statusCode: 409;
  message: string;
  error: "Conflict";
}
```

**Common Causes:**
- Active temporary token already exists for this phone number
- Rate limiting - too many token requests

#### 408 Request Timeout
```typescript
{
  statusCode: 408;
  message: string;
  error: "Request Timeout";
}
```

#### 429 Too Many Requests
```typescript
{
  statusCode: 429;
  message: string;
  error: "Too Many Requests";
}
```

#### 500 Internal Server Error
```typescript
{
  statusCode: 500;
  message: string;
  error: "Internal Server Error";
}
```

#### 503 Service Unavailable
```typescript
{
  statusCode: 503;
  message: string;
  error: "Service Unavailable";
}
```

## Technical Implementation

### Business Logic Flow

1. **Phone Number Validation**:
   - Validates phone number format
   - Checks phone number exists in user database
   - Verifies user account is active and eligible

2. **Token Generation**:
   - Creates cryptographically secure temporary token
   - Sets appropriate expiration time (typically 15-30 minutes)
   - Stores token association with user account

3. **Security Measures**:
   - Rate limiting to prevent abuse
   - Token uniqueness validation
   - Secure random token generation

4. **Response Construction**:
   - Returns token with metadata
   - Includes expiration information
   - Provides token type classification

### Token Characteristics

- **Format**: JWT or custom secure token format
- **Expiration**: Short-lived (15-30 minutes typical)
- **Scope**: Limited permissions for specific operations
- **Single Use**: May be designed for one-time use scenarios
- **Revocation**: Can be invalidated before natural expiration

### Database Operations

- **User Lookup**: Phone number-based user identification
- **Token Storage**: Temporary token persistence with expiration
- **Rate Limiting**: Request frequency tracking
- **Audit Logging**: Token creation and usage tracking

## Usage Examples

### Basic Temporary Token Creation

```bash
curl -X POST "https://api.example.com/v1/users/create-temporary-access-token" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+821012345678"
  }'
```

### Response Example

```json
{
  "temporaryAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsInBob25lIjoiKzgyMTAxMjM0NTY3OCIsInR5cGUiOiJ0ZW1wb3JhcnkiLCJleHAiOjE2OTMxNjI4MDAsImlhdCI6MTY5MzE2MTAwMH0.signature",
  "expiresAt": "2025-08-22T10:30:00.000Z",
  "phoneNumber": "+821012345678",
  "tokenType": "temporary",
  "issuedAt": "2025-08-22T10:00:00.000Z"
}
```

### JavaScript SDK Example

```javascript
const createTemporaryToken = async (phoneNumber) => {
  const response = await fetch('/v1/users/create-temporary-access-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      phone: phoneNumber
    })
  });
  
  if (response.ok) {
    const tokenData = await response.json();
    return tokenData;
  } else {
    throw new Error('Failed to create temporary access token');
  }
};
```

## Business Rules & Constraints

### Validation Rules

1. **Phone Number Format**: Must be valid international or domestic format
2. **User Existence**: Phone number must be registered in the system
3. **Account Status**: User account must be active and eligible for temporary tokens
4. **Rate Limiting**: Maximum number of token requests per phone number per time period

### Business Constraints

1. **Token Expiration**: Tokens have short expiration times for security
2. **Single Active Token**: Only one temporary token per phone number at a time
3. **Usage Scope**: Tokens have limited permissions and specific use cases
4. **Audit Requirements**: All token creation and usage must be logged

### Construction Industry Context

1. **Worker Onboarding**: Temporary access for new construction workers
2. **Safety Compliance**: Limited access for safety documentation verification
3. **Emergency Access**: Quick access grants for urgent construction site needs
4. **Contractor Integration**: Temporary access for external contractors

## Error Handling & Edge Cases

### Common Error Scenarios

1. **Invalid Phone Number**: Malformed or non-existent phone numbers
2. **User Not Found**: Phone number not registered in system
3. **Rate Limiting**: Too many token requests from same phone number
4. **System Overload**: High concurrent request volumes
5. **Token Generation Failure**: Cryptographic or system failures

### Recovery Mechanisms

1. **Input Validation**: Clear error messages for format issues
2. **Retry Logic**: Appropriate retry mechanisms for transient failures
3. **Graceful Degradation**: Fallback mechanisms during high load
4. **Error Reporting**: Comprehensive error logging and monitoring

## Security Considerations

### Token Security

1. **Cryptographic Strength**: Secure random token generation
2. **Time-Limited**: Short expiration times minimize exposure risk
3. **Scope Limitation**: Restricted permissions for temporary tokens
4. **Secure Transmission**: HTTPS-only token delivery

### Privacy & Data Protection

1. **Phone Number Privacy**: Minimal phone number exposure in responses
2. **Token Confidentiality**: Tokens contain no sensitive user data
3. **Audit Trail**: Comprehensive logging without exposing sensitive information
4. **GDPR Compliance**: Appropriate data handling and retention policies

### Rate Limiting & Abuse Prevention

1. **Request Frequency**: Limits on token creation frequency per phone number
2. **IP-based Limiting**: Additional protection against distributed abuse
3. **Pattern Detection**: Monitoring for unusual request patterns
4. **Account Protection**: Mechanisms to protect against account takeover attempts

## Integration Patterns

### Common Integration Scenarios

1. **Password Reset Flow**:
   ```bash
   # Step 1: Request temporary token
   POST /v1/users/create-temporary-access-token
   
   # Step 2: Use token for password reset
   POST /v1/users/reset-password
   Authorization: Bearer {temporaryAccessToken}
   ```

2. **Account Verification**:
   ```bash
   # Step 1: Create temporary token
   POST /v1/users/create-temporary-access-token
   
   # Step 2: Verify account with token
   POST /v1/users/verify-account
   Authorization: Bearer {temporaryAccessToken}
   ```

3. **Limited Access Grant**:
   ```bash
   # Step 1: Generate temporary access
   POST /v1/users/create-temporary-access-token
   
   # Step 2: Access protected resources
   GET /v1/protected-resource
   Authorization: Bearer {temporaryAccessToken}
   ```

### Related APIs

1. **User Authentication**: Regular sign-in processes
2. **Password Management**: Password reset and update operations
3. **Account Verification**: Phone number and identity verification
4. **SMS Integration**: Token delivery via SMS messages

## Performance Characteristics

### Expected Performance

- **Response Time**: < 200ms for token generation
- **Throughput**: 500+ requests per second under normal load
- **Token Generation**: Optimized cryptographic operations
- **Database Impact**: Minimal with proper indexing

### Scalability Considerations

1. **Token Storage**: Efficient temporary token storage strategies
2. **Cache Integration**: Token validation caching mechanisms
3. **Database Optimization**: Indexes on phone number lookups
4. **Rate Limiting**: Distributed rate limiting for horizontal scaling

## Monitoring & Observability

### Key Metrics

1. **Token Creation Rate**: Requests per second/minute/hour
2. **Success Rate**: Percentage of successful token generations
3. **Error Rate**: Distribution of error types and frequencies
4. **Token Usage**: Utilization patterns and expiration rates

### Alerting

1. **High Error Rate**: Alerts on unusual failure rates
2. **Rate Limiting**: Notifications on frequent rate limiting triggers
3. **Performance Degradation**: Response time threshold alerts
4. **Security Events**: Suspicious request pattern detection

## Changelog & Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-08-22 | Initial comprehensive documentation |

## Additional Notes

### Use Case Scenarios

1. **New User Onboarding**: Temporary access during registration process
2. **Account Recovery**: Limited access for account recovery workflows
3. **Emergency Access**: Quick access grants for urgent situations
4. **Third-Party Integration**: Temporary access for external system integration

### Best Practices

1. **Token Lifecycle Management**: Proper token creation, validation, and cleanup
2. **Security First**: Always prioritize security over convenience
3. **Error Handling**: Comprehensive error handling and user feedback
4. **Monitoring**: Continuous monitoring of token usage patterns

### Future Enhancements

1. **Multi-Factor Authentication**: Integration with SMS/email verification
2. **Advanced Rate Limiting**: More sophisticated rate limiting algorithms
3. **Token Scoping**: More granular permission scoping for temporary tokens
4. **Analytics Integration**: Enhanced analytics and reporting capabilities