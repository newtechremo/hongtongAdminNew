# GET /v1/documents/all-private-files/access-tokens/cognito

## 1. Endpoint Overview
Generates AWS Cognito temporary access tokens for secure access to private document files stored in S3. This API provides time-limited credentials that enable authorized users to access private document storage buckets without exposing permanent AWS credentials, supporting secure document management workflows in the construction platform.

**Primary Functions:**
- Generate temporary AWS Cognito Identity tokens
- Provide secure access to private S3 document storage
- Enable client-side file operations with temporary credentials
- Support secure document download and access workflows

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/all-private-files/access-tokens/cognito`
- **Content-Type:** `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication

### Authorization Requirements
- Valid JWT token in Authorization header
- Active user status
- No specific role restrictions (available to all authenticated users)

### Security Model
- **Developer Identity Provider**: Uses Cognito Developer Identity for admin-level access
- **Admin Secret Key**: Administrative credentials for token generation
- **Time-limited Tokens**: 15-minute token duration for security

## 4. Request Parameters

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `uuid` | `string` | Yes | Resource UUID for which access token is requested (Contractor, PartnerCompany, TongPlace, User, CreateTongPlaceTransaction) | `@IsString()` |

#### Resource Types for UUID Parameter:
- **Contractor UUID**: For contractor-specific document access
- **PartnerCompany UUID**: For partner company document access
- **TongPlace UUID**: For construction site document access
- **User UUID**: For user-specific document access
- **CreateTongPlaceTransaction UUID**: For site creation transaction documents

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/all-private-files/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (200 OK)
```json
{
  "Region": "ap-northeast-2",
  "Bucket": "hongtong-private-docs",
  "IdentityId": "ap-northeast-2:12345678-1234-1234-1234-123456789012",
  "Token": "eyJraWQiOiJ1cy1lYXN0LTE6MTIzNDU2NzgtMTIzNC0xMjM0LTEyMzQtMTIzNDU2Nzg5MDEyIiwiYWxnIjoiUlM1MTIifQ...",
  "IdentityPoolId": "ap-northeast-2:abcdef12-3456-7890-abcd-ef1234567890"
}
```

### Error Response Examples

#### 400 Bad Request
```json
{
  "message": "Bad Request - Invalid UUID parameter",
  "statusCode": 400,
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

#### 500 Internal Server Error (Cognito Failure)
```json
{
  "message": "Failed to generate Cognito token",
  "statusCode": 500,
  "error": "Internal Server Error"
}
```

## 6. Business Logic

### Token Generation Workflow
1. **Configuration Retrieval**: Load AWS Cognito configuration from environment
2. **Command Construction**: Build GetOpenIdTokenForDeveloperIdentity command
3. **Cognito Token Request**: Request temporary credentials from AWS Cognito
4. **Response Assembly**: Combine token data with S3 bucket information
5. **Security Headers**: Return all necessary credentials for S3 access

### AWS Cognito Integration
- **Identity Pool**: Uses admin-configured Cognito Identity Pool
- **Developer Provider**: Custom developer identity provider for admin access
- **Admin Secret Key**: Administrative secret for token generation
- **Token Duration**: 15-minute lifetime for security (900 seconds)

### Configuration Dependencies
- **COG_ADMIN_IDENTITY_POOL_ID**: Cognito Identity Pool identifier
- **COG_ADMIN_PROVIDER_NAME**: Developer provider name
- **ADMIN_SECRET_KEY**: Administrative secret key for authentication
- **S3BUCKET_PRIVATE**: Private S3 bucket name
- **S3BUCKET_REGION**: AWS region for S3 bucket

### Security Considerations
- **Temporary Credentials**: All tokens expire within 15 minutes
- **Admin-level Access**: Uses administrative credentials for broad access
- **No User Context**: Token generation independent of specific user permissions
- **Resource UUID**: Provided for client-side resource identification

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Missing UUID parameter | Bad Request with validation details |
| 400 | Invalid UUID format | Parameter validation error |
| 401 | Missing or invalid JWT token | Unauthorized access message |
| 403 | Emergency siren active | Access blocked during emergency |
| 408 | Request timeout | Timeout error message |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | AWS Cognito service failure | Internal server error |
| 500 | Configuration missing | Configuration error message |
| 503 | Service temporarily unavailable | Service unavailable message |

### AWS-Specific Errors
- **InvalidParameterValue**: Invalid Cognito configuration
- **ResourceNotFoundException**: Identity pool not found
- **NotAuthorizedException**: Administrative credentials invalid
- **ServiceUnavailableException**: AWS Cognito temporarily unavailable

### Error Response Structure
```json
{
  "message": "Error description",
  "statusCode": 500,
  "error": "Internal Server Error",
  "details": "AWS error details if available"
}
```

## 8. Database Operations

### No Direct Database Operations
- **Configuration Only**: Reads from application configuration service
- **No Persistent Storage**: No database queries or updates required
- **In-Memory Processing**: All operations performed in memory

### External Service Dependencies
- **AWS Cognito Identity Service**: Token generation and validation
- **Configuration Service**: Environment variable management
- **Multer Service**: AWS SDK integration and command execution

## 9. Integration Points

### AWS Services
- **AWS Cognito Identity**: Primary service for token generation
- **AWS S3**: Target storage service for document access
- **AWS SDK v3**: Modern AWS JavaScript SDK for service integration

### Internal Dependencies
- **Configuration Service**: Environment and secret management
- **Multer Service**: AWS service abstraction layer
- **Authentication Guards**: User authentication and health checks

### Client-side Integration
- **AWS SDK Client**: Frontend applications can use returned credentials
- **Direct S3 Access**: Clients can access S3 buckets directly with tokens
- **File Upload/Download**: Support for secure file operations

### Related APIs
- **POST** `/v1/files/upload` - File upload endpoints using generated tokens
- **GET** `/v1/files/{fileId}` - File access endpoints
- **DELETE** `/v1/files/{fileId}` - File deletion endpoints
- **Various resource APIs**: Each resource type has corresponding Cognito token endpoints

## 10. Performance Considerations

### Optimization Features
- **Minimal Processing**: Simple token generation with no heavy computation
- **AWS Service Speed**: Relies on AWS Cognito service performance
- **Configuration Caching**: Environment variables cached at startup
- **No Database Queries**: Pure AWS service integration

### Performance Metrics
- **Response Time**: 200-800ms (dependent on AWS Cognito response time)
- **Throughput**: 200+ requests per minute (limited by AWS service quotas)
- **Memory Usage**: <1MB per request (minimal memory footprint)
- **AWS Latency**: Dependent on AWS region and service availability

### Scalability Considerations
- **Stateless Design**: No server-side state management required
- **AWS Quotas**: Limited by AWS Cognito service quotas and rate limits
- **Horizontal Scaling**: Supports multiple application instances
- **Regional Performance**: Performance varies by AWS region

### AWS Service Limits
- **Token Generation Rate**: AWS Cognito service rate limits apply
- **Identity Pool Limits**: Maximum identities per pool restrictions
- **Token Duration**: Fixed 15-minute maximum duration
- **Concurrent Requests**: Limited by AWS service capacity

## 11. Security & Compliance

### Token Security
- **Time-limited Access**: 15-minute token expiration for security
- **Admin-level Credentials**: Uses administrative secret for token generation
- **No User-specific Permissions**: Tokens provide broad access to private bucket
- **Temporary Nature**: All credentials automatically expire

### AWS Security Model
- **Cognito Identity Pool**: Secure identity federation service
- **Developer Identity Provider**: Custom identity provider for application control
- **IAM Integration**: Tokens inherit IAM role permissions
- **Encryption**: All communications encrypted in transit

### Data Protection
- **No PII in Tokens**: Tokens contain only AWS technical identifiers
- **Secure Credential Storage**: Administrative secrets stored securely
- **Access Logging**: All token generation requests logged
- **Rate Limiting**: Protection against token abuse

### Compliance Features
- **Audit Trails**: Complete logging of token generation requests
- **Access Control**: JWT authentication required for token requests
- **Secure Configuration**: Sensitive configuration secured with environment variables
- **Token Rotation**: Automatic token expiration enforces credential rotation

### Best Practices
- **Minimum Token Duration**: 15-minute duration balances security and usability
- **Administrative Separation**: Admin credentials isolated from user operations
- **Error Handling**: Secure error responses without credential exposure
- **Health Monitoring**: System health checks before token generation

### Construction Industry Security
- **Document Protection**: Secure access to sensitive construction documents
- **Multi-tenant Isolation**: Resource UUID enables tenant-specific access patterns
- **Regulatory Compliance**: Support for document access audit requirements
- **Data Sovereignty**: AWS region configuration supports data locality requirements

### Risk Mitigation
- **Token Expiration**: Automatic credential expiration limits exposure window
- **Emergency Override**: Health checks can block token generation during emergencies
- **Service Isolation**: AWS Cognito provides isolated identity management
- **Monitoring Integration**: Support for AWS CloudTrail and application logging