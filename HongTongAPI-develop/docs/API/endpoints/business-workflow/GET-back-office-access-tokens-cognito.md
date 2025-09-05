# GET /v1/create-tong-places-transaction/back-office/access-tokens/cognito

## 1. Endpoint Overview

**AWS Cognito Access Token Generation for Construction Site Transaction Files**

This endpoint provides back-office administrators with secure, temporary AWS Cognito access tokens specifically designed for accessing private file resources related to construction site creation transactions. The endpoint generates time-limited AWS credentials that enable secure access to business registration documents, site images, and other sensitive files stored in private S3 buckets during the transaction approval process.

The generated tokens are scoped to construction site transaction file resources and include proper AWS identity pool integration with developer identity authentication, ensuring secure and auditable file access for administrative review processes.

## 2. HTTP Method & URL

**GET** `/v1/create-tong-places-transaction/back-office/access-tokens/cognito`

**Base URL**: `https://api.hyeonjang-tong.com`  
**Full URL**: `https://api.hyeonjang-tong.com/v1/create-tong-places-transaction/back-office/access-tokens/cognito`

## 3. Authentication & Authorization

### Required Headers
```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Guards
- **Primary Guard**: `JWTBackOfficeAdminGuard`
  - Validates JWT token for back-office administrator authentication
  - Ensures user has administrative privileges to access transaction files
  - Token must contain valid back-office admin credentials

### Authorization Requirements
- **Role**: Back-Office Administrator only
- **Permission Level**: Administrative file access authority
- **AWS Integration**: Authorized to generate AWS Cognito developer identity tokens
- **File Access Scope**: Construction site transaction file resources only

### Security Features
- JWT token validation with back-office specific claims
- AWS Cognito developer identity integration
- Time-limited token generation (15 minutes)
- Resource-scoped access control
- Audit trail logging for token generation

## 4. Request Parameters

### Query Parameters

| Parameter | Type | Required | Validation | Description |
|-----------|------|----------|------------|-------------|
| `uuid` | string | **Yes** | UUID v4 | Resource identifier for file access scope |

### Parameter Details

#### uuid (Required)
- **Format**: UUID v4
- **Purpose**: Identifies the specific resource (transaction, contractor, or related entity) for which file access is being requested
- **Security Scope**: Used to generate resource-specific AWS Cognito identity
- **File Access Control**: Limits AWS S3 access to files associated with the specified UUID

### Query Parameter Example
```http
GET /v1/create-tong-places-transaction/back-office/access-tokens/cognito?uuid=987e6543-e21b-12d3-a456-426614174000 HTTP/1.1
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/create-tong-places-transaction/back-office/access-tokens/cognito?uuid=987e6543-e21b-12d3-a456-426614174000 HTTP/1.1
Host: api.hyeonjang-tong.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response Example (200 OK)
```json
{
  "Region": "ap-northeast-2",
  "Bucket": "hyeonjang-tong-private-files",
  "IdentityId": "ap-northeast-2:12345678-1234-1234-1234-123456789012",
  "Token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2NvZ25pdG8taWRlbnRpdHkuYXAtbm9ydGhlYXN0LTIuYW1hem9uYXdzLmNvbSIsImF1ZCI6ImFwLW5vcnRoZWFzdC0yOjEyMzQ1Njc4LTEyMzQtMTIzNC0xMjM0LTEyMzQ1Njc4OTAxMiIsInN1YiI6ImFwLW5vcnRoZWFzdC0yOjEyMzQ1Njc4LTEyMzQtMTIzNC0xMjM0LTEyMzQ1Njc4OTAxMiIsImF1dGhfdGltZSI6MTcwNTMzNTk0NSwiZXhwIjoxNzA1MzM2ODQ1LCJpYXQiOjE3MDUzMzU5NDUsImFtciI6WyJhdXRoZW50aWNhdGVkIl19...",
  "IdentityPoolId": "ap-northeast-2:12345678-1234-1234-1234-123456789012"
}
```

### Error Response Examples

#### 400 Bad Request - Missing UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request. UUID parameter is required for Cognito token generation.",
  "error": "Bad Request",
  "timestamp": "2024-01-25T15:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/access-tokens/cognito"
}
```

#### 401 Unauthorized - Invalid Admin Token
```json
{
  "statusCode": 401,
  "message": "Invalid or expired back-office administrator token",
  "error": "Unauthorized",
  "timestamp": "2024-01-25T15:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/access-tokens/cognito"
}
```

#### 403 Forbidden - Insufficient Privileges
```json
{
  "statusCode": 403,
  "message": "Forbidden. Back-office administrator privileges required for Cognito token generation.",
  "error": "Forbidden",
  "timestamp": "2024-01-25T15:30:45.123Z",
  "path": "/v1/create-tong-places-transaction/back-office/access-tokens/cognito"
}
```

## 6. Business Logic

### Core Token Generation Workflow

#### Phase 1: Configuration and Parameters
```typescript
// AWS Cognito configuration retrieval
const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
const cognitoDevProviderName = this.configService.get('COG_DEV_PROVIDER_NAME');
const Bucket = this.configService.get('S3BUCKET_PRIVATE');
const Region = this.configService.get('S3BUCKET_REGION');
```

#### Phase 2: AWS Cognito Command Construction
```typescript
// Create AWS Cognito developer identity command
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId,
  Logins: {
    [cognitoDevProviderName]: `${query.uuid}/${CREATE_TONG_PLACE_TRANSACTION_PREFIX}`
  },
  TokenDuration: 15 * 60 // 15 minutes in seconds
});
```

#### Phase 3: Token Generation and Response Assembly
```typescript
// Generate AWS Cognito identity token
const { IdentityId, Token } = 
  await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(command);

// Assemble response with all necessary AWS access information
return {
  Region,
  Bucket,
  IdentityId,
  Token,
  IdentityPoolId
};
```

### Key Business Rules

#### Resource-Scoped Access Control
- **UUID-Based Scoping**: Each generated token is scoped to a specific resource UUID
- **Prefix-Based Organization**: Uses `CREATE_TONG_PLACE_TRANSACTION_PREFIX` for resource categorization
- **Time-Limited Access**: 15-minute token expiration for security
- **S3 Bucket Scoping**: Tokens grant access to private S3 bucket only

#### Administrative Authority
- **Back-Office Only**: Only back-office administrators can generate these tokens
- **File Review Purpose**: Intended for administrative review of transaction documents
- **Audit Trail**: All token generation activities are logged for compliance

#### AWS Integration Pattern
```typescript
// Developer identity login format
const loginKey = `${query.uuid}/${CREATE_TONG_PLACE_TRANSACTION_PREFIX}`;

// This creates a unique AWS identity per resource UUID
// enabling fine-grained access control and audit tracking
Logins: {
  [cognitoDevProviderName]: loginKey
}
```

### Security Considerations
- **Token Expiration**: Fixed 15-minute lifespan prevents token misuse
- **Resource Binding**: Token tied to specific resource UUID
- **Role Validation**: Administrative role verification before token generation
- **Session Isolation**: Each request generates unique AWS identity

## 7. Error Handling

### HTTP Status Codes

| Status Code | Scenario | Description | Action Required |
|-------------|----------|-------------|-----------------|
| 200 | Success | Cognito token generated successfully | Use token for AWS S3 access |
| 400 | Bad Request | Missing or invalid UUID parameter | Provide valid UUID v4 parameter |
| 401 | Unauthorized | Invalid or expired JWT token | Refresh back-office admin token |
| 403 | Forbidden | Insufficient administrative privileges | Verify back-office admin role |
| 500 | Internal Server Error | AWS Cognito service error | Contact technical support |
| 503 | Service Unavailable | AWS services temporarily unavailable | Retry after specified interval |

### Specific Error Scenarios

#### Parameter Validation Errors
```typescript
// Missing UUID parameter
if (!query.uuid) {
  throw new BadRequestException({
    message: "Bad Request. UUID parameter is required for Cognito token generation."
  });
}

// Invalid UUID format
if (!isUUID(query.uuid, 4)) {
  throw new BadRequestException({
    message: "Invalid UUID format. Must be valid UUID v4."
  });
}
```

#### AWS Service Errors
```typescript
// AWS Cognito service failures
try {
  const { IdentityId, Token } = 
    await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(command);
} catch (error) {
  if (error.name === 'ResourceNotFound') {
    throw new InternalServerErrorException({
      message: "AWS Cognito Identity Pool not found or misconfigured."
    });
  }
  
  if (error.name === 'LimitExceeded') {
    throw new ServiceUnavailableException({
      message: "AWS Cognito rate limit exceeded. Please retry after a moment."
    });
  }
  
  throw new InternalServerErrorException({
    message: "Failed to generate AWS Cognito token. Please try again."
  });
}
```

### Error Recovery Strategies
- **Retry Logic**: Automatic retry for transient AWS service errors
- **Graceful Degradation**: Alternative file access methods for critical operations
- **Circuit Breaker**: AWS service health monitoring and failover

## 8. Database Operations

### No Direct Database Operations
This endpoint does not perform direct database operations. It focuses on:
- **Configuration Retrieval**: Environment-based AWS configuration
- **AWS Service Integration**: Cognito Identity Pool operations
- **Token Generation**: AWS SDK operations

### Configuration Dependencies
```typescript
// Required configuration values
const requiredConfig = [
  'COG_IDENTITY_POOL_ID',      // AWS Cognito Identity Pool ID
  'COG_DEV_PROVIDER_NAME',     // Developer provider name
  'S3BUCKET_PRIVATE',          // Private S3 bucket name
  'S3BUCKET_REGION'            // AWS region
];
```

### Logging and Audit
```typescript
// Token generation audit logging
this.logger.info('AWS Cognito token generated for back-office admin', {
  adminUUID: req.decodedToken.user.user.uuid,
  resourceUUID: query.uuid,
  identityId: IdentityId,
  tokenDuration: 15 * 60,
  generatedAt: new Date().toISOString(),
  purpose: 'CREATE_TONG_PLACE_TRANSACTION_FILE_ACCESS'
});
```

## 9. Integration Points

### AWS Service Integration

#### AWS Cognito Identity Service
```typescript
// Direct AWS SDK integration for identity token generation
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: this.configService.get('COG_IDENTITY_POOL_ID'),
  Logins: {
    [cognitoDevProviderName]: `${query.uuid}/${CREATE_TONG_PLACE_TRANSACTION_PREFIX}`
  },
  TokenDuration: 15 * 60
});

const { IdentityId, Token } = 
  await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(command);
```

#### MulterService Integration
```typescript
// Service layer abstraction for AWS operations
const tokenResponse = await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(command);
```

#### Configuration Service
```typescript
// Environment-based configuration management
const awsConfig = {
  identityPoolId: this.configService.get('COG_IDENTITY_POOL_ID'),
  devProviderName: this.configService.get('COG_DEV_PROVIDER_NAME'),
  privateBucket: this.configService.get('S3BUCKET_PRIVATE'),
  region: this.configService.get('S3BUCKET_REGION')
};
```

### Client-Side Integration

#### AWS SDK Client Usage
```javascript
// Client-side AWS SDK configuration using generated token
const cognitoCredentials = new AWS.CognitoIdentityCredentials({
  IdentityPoolId: response.IdentityPoolId,
  IdentityId: response.IdentityId,
  Token: response.Token
});

// S3 client configuration
const s3Client = new AWS.S3({
  region: response.Region,
  credentials: cognitoCredentials
});

// File access using generated credentials
const fileUrl = await s3Client.getSignedUrlPromise('getObject', {
  Bucket: response.Bucket,
  Key: 'transactions/987e6543-e21b-12d3-a456-426614174000/business-registration.pdf',
  Expires: 900 // 15 minutes
});
```

### Related System Integration
- **File Management System**: S3 private bucket access
- **Audit System**: Token generation and usage logging
- **Monitoring System**: AWS service health and usage monitoring
- **Admin Dashboard**: Integration with back-office administrative interfaces

## 10. Performance Considerations

### Token Generation Performance
```typescript
// Optimized AWS command execution
const tokenGenerationStart = Date.now();

try {
  const { IdentityId, Token } = 
    await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(command);
    
  const generationTime = Date.now() - tokenGenerationStart;
  
  // Performance monitoring
  this.logger.info('Cognito token generation performance', {
    generationTimeMs: generationTime,
    resourceUUID: query.uuid
  });
} catch (error) {
  const failureTime = Date.now() - tokenGenerationStart;
  this.logger.error('Cognito token generation failed', {
    failureTimeMs: failureTime,
    error: error.message
  });
}
```

### Caching Considerations
```typescript
// Token caching strategy (if implemented)
const cacheKey = `cognito-token:${query.uuid}:${adminUUID}`;
const cachedToken = await this.cacheService.get(cacheKey);

if (cachedToken && !this.isTokenNearExpiry(cachedToken)) {
  return cachedToken;
}

// Generate new token and cache with appropriate TTL
const newToken = await this.generateCognitoToken(query.uuid);
await this.cacheService.set(cacheKey, newToken, 14 * 60); // Cache for 14 minutes

return newToken;
```

### AWS Service Optimization
- **Connection Pooling**: AWS SDK connection optimization
- **Regional Optimization**: Use appropriate AWS region for minimal latency
- **Request Batching**: Batch multiple token requests when possible
- **Circuit Breaker**: AWS service health monitoring

### Response Time Targets
- **Target Response Time**: < 500ms for token generation
- **AWS Service Latency**: < 300ms for Cognito Identity operations
- **Total Processing Time**: < 200ms for non-AWS processing
- **Timeout Configuration**: 10s maximum request timeout

## 11. Security & Compliance

### AWS Security Architecture
```typescript
// Secure AWS Cognito developer identity configuration
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: this.configService.get('COG_IDENTITY_POOL_ID'),
  Logins: {
    // Resource-scoped developer identity
    [cognitoDevProviderName]: `${query.uuid}/${CREATE_TONG_PLACE_TRANSACTION_PREFIX}`
  },
  TokenDuration: 15 * 60 // Minimal viable token duration
});
```

### Access Control Matrix
| Role | Token Generation | File Access Scope | AWS Resources |
|------|------------------|-------------------|---------------|
| Back-Office Admin | Authorized | Transaction files only | Private S3 bucket |
| Contractor User | Not Authorized | None | None |
| Regular User | Not Authorized | None | None |

### Token Security Features
- **Time-Limited Access**: 15-minute token expiration
- **Resource Binding**: UUID-scoped access control  
- **Single-Use Pattern**: Tokens generated per request
- **Developer Identity**: AWS Cognito developer identity integration
- **Audit Logging**: Complete token generation audit trail

### Compliance Implementation
```typescript
// GDPR and compliance logging
this.logger.info('AWS Cognito file access token generated', {
  adminUUID: req.decodedToken.user.user.uuid,
  resourceUUID: query.uuid,
  accessPurpose: 'ADMINISTRATIVE_TRANSACTION_REVIEW',
  tokenDuration: 15 * 60,
  awsIdentityId: IdentityId,
  generatedAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  complianceFlags: {
    dataProcessingLawful: true,
    administrativeOverride: true,
    businessJustification: 'CONSTRUCTION_SITE_APPROVAL_PROCESS'
  }
});
```

### Data Protection Measures
- **Token Encryption**: AWS-managed token encryption
- **Transmission Security**: HTTPS-only token delivery
- **Storage Security**: No server-side token storage
- **Access Logging**: Complete access audit trail
- **Principal Authentication**: Strong admin authentication requirements

### AWS IAM Integration
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "cognito-identity.amazonaws.com"
      },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::hyeonjang-tong-private-files/transactions/${cognito-identity.amazonaws.com:sub}/*",
      "Condition": {
        "StringEquals": {
          "cognito-identity.amazonaws.com:aud": "ap-northeast-2:12345678-1234-1234-1234-123456789012"
        },
        "ForAllValues:StringLike": {
          "cognito-identity.amazonaws.com:amr": "authenticated"
        }
      }
    }
  ]
}
```

### Security Best Practices
- **Least Privilege Access**: Minimal AWS permissions for file access
- **Token Rotation**: Per-request token generation
- **Request Validation**: Comprehensive input validation and sanitization
- **Error Sanitization**: Sanitized error messages to prevent information leakage
- **Rate Limiting**: Request throttling to prevent token abuse
- **Monitoring Integration**: AWS CloudWatch integration for security monitoring

---

**Last Updated**: January 2024  
**API Version**: v1  
**Documentation Version**: 1.0.0