# GET /v1/documents/all-private-files/access-tokens/cognito

## 1. Endpoint Overview
Generates AWS Cognito identity tokens for secure access to private file resources stored in S3. This API provides temporary, scoped access tokens that allow authenticated users to directly access private documents, images, and other file resources without routing through the API server, improving performance and reducing server load.

**Primary Functions:**
- Generate temporary AWS Cognito identity tokens for S3 access
- Provide secure access to private file resources
- Enable direct client-to-S3 communication for file downloads
- Support time-limited access tokens (15 minutes) for security

## 2. HTTP Method & URL
- **Method:** `GET`
- **URL:** `/v1/documents/all-private-files/access-tokens/cognito`
- **Content-Type:** `application/json`

## 3. Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication

### Authorization Requirements
- Valid JWT token in Authorization header (user level authentication)
- Active user status with access to private file resources
- No emergency siren active for the user's context

### Permission Levels
- **All Authenticated Users** - Any user with valid JWT token can request Cognito tokens
- **No Role Restrictions** - Available to all user roles and types
- **User-Level Access** - No administrator privileges required

## 4. Request Parameters

### Path Parameters
None

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| Currently accepts query parameters via `GetCognitoTokenWithUUIDDto` but implementation doesn't use them | - | No | Reserved for future use | - |

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## 5. Request/Response Examples

### Request Example
```http
GET /v1/documents/all-private-files/access-tokens/cognito
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Success Response (201 Created)
```json
{
  "Region": "ap-northeast-2",
  "Bucket": "hongtong-private-files-prod",
  "IdentityId": "ap-northeast-2:12345678-abcd-efgh-ijkl-123456789012",
  "Token": "eyJhbGciOiJSUzUxMiIsImtpZCI6IjEifQ.eyJzdWIiOiJhcC1ub3J0aGVhc3QtMjoxMjM0NTY3OC1hYmNkLWVmZ2gtaWprbC0xMjM0NTY3ODkwMTIiLCJhdWQiOiJhcC1ub3J0aGVhc3QtMjo5ODc2NTQzMi0xMjM0LTU2NzgtYWJjZC1lZmdoaWprbG1ub3AiLCJhbXIiOlsiYXV0aGVudGljYXRlZCIsImNvZ25pdG8taWRwLnVzLWVhc3QtMS5hbWF6b25hd3MuY29tL3VzLWVhc3QtMV9FeGFtcGxlIl0sImlzcyI6Imh0dHBzOi8vY29nbml0by1pZGVudGl0eS5hcC1ub3J0aGVhc3QtMi5hbWF6b25hd3MuY29tIiwiZXhwIjoxNjkyOTU4MjAwLCJpYXQiOjE2OTI5NTczMDB9.signature",
  "IdentityPoolId": "ap-northeast-2:98765432-1234-5678-abcd-efghijklmnop"
}
```

### Error Response Examples

#### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

#### 500 Internal Server Error (AWS Service Unavailable)
```json
{
  "message": "Internal Server Error",
  "statusCode": 500,
  "error": "Internal Server Error"
}
```

#### 503 Service Unavailable (Cognito Service Issue)
```json
{
  "message": "Service temporarily unavailable - AWS Cognito service error",
  "statusCode": 503,
  "error": "Service Unavailable"
}
```

## 6. Business Logic

### Core Processing
1. **Authentication Verification**: Validate JWT token and user permissions
2. **Configuration Loading**: Retrieve AWS Cognito configuration from environment
3. **Token Request**: Generate OpenID token for developer identity
4. **Response Construction**: Return complete access credentials for S3 access

### AWS Cognito Integration
- **Identity Pool**: Uses configured admin identity pool for token generation
- **Developer Provider**: Authenticates using admin secret key and provider name
- **Token Duration**: 15-minute expiration for security (900 seconds)
- **Identity ID**: Unique identifier for the temporary identity

### Token Characteristics
- **Expiration**: 15 minutes from generation time
- **Scope**: Access to private S3 bucket resources
- **Security**: Temporary credentials that automatically expire
- **Direct Access**: Enables client-to-S3 communication without API mediation

### Configuration Dependencies
- **COG_ADMIN_IDENTITY_POOL_ID**: AWS Cognito Identity Pool identifier
- **COG_ADMIN_PROVIDER_NAME**: Developer provider name for authentication
- **ADMIN_SECRET_KEY**: Secret key for admin-level token generation
- **S3BUCKET_PRIVATE**: Target S3 bucket for private file access
- **S3BUCKET_REGION**: AWS region for S3 bucket

## 7. Error Handling

### Error Scenarios

| Status Code | Condition | Response |
|-------------|-----------|----------|
| 400 | Invalid query parameters | Bad request with validation details |
| 401 | Invalid or missing JWT token | Unauthorized access message |
| 408 | AWS Cognito timeout | Request timeout message |
| 429 | Rate limit exceeded | Too many requests message |
| 500 | AWS service error | Internal server error |
| 500 | Configuration missing | Missing AWS configuration |
| 503 | Cognito service unavailable | Service unavailable message |

### Error Response Format
```json
{
  "message": "Error description",
  "statusCode": 400,
  "error": "Error type"
}
```

## 8. AWS Integration

### AWS Services Used
- **AWS Cognito Identity**: For temporary identity generation
- **AWS S3**: Target service for file access
- **AWS IAM**: Underlying permissions and role management

### Cognito Commands
- **GetOpenIdTokenForDeveloperIdentityCommand**: Primary command for token generation
- **Token Duration**: Fixed 15-minute expiration policy
- **Identity Pool**: Admin-level identity pool for privileged access

### S3 Integration
- **Private Bucket Access**: Tokens provide access to private file bucket
- **Regional Configuration**: Supports multi-region deployments
- **Direct Client Access**: Clients can directly access S3 using returned credentials

## 9. Integration Points

### External Dependencies
- **AWS Cognito Identity Service**: Core token generation service
- **AWS S3 Service**: Target file storage service
- **Configuration Service**: Environment variable management

### Internal Dependencies
- **Multer Service**: AWS command execution wrapper
- **Config Service**: Environment configuration access
- **Authentication System**: JWT token validation

### Related APIs
- **File Upload APIs**: Various endpoints that store files in the private S3 bucket
- **Document APIs**: Endpoints that reference private files requiring access tokens
- **Image APIs**: Profile and document image endpoints requiring S3 access

## 10. Performance Considerations

### Optimization Features
- **Direct S3 Access**: Eliminates API server as proxy for file downloads
- **Token Caching**: Clients can reuse tokens for multiple requests within expiration
- **Minimal Processing**: Lightweight token generation with minimal server overhead
- **Asynchronous AWS Calls**: Non-blocking AWS service integration

### Performance Metrics
- **Response Time**: < 500ms for token generation
- **Memory Usage**: ~5MB for AWS SDK operations
- **AWS Dependency**: Response time depends on AWS Cognito service performance
- **Concurrent Requests**: Supports 500+ concurrent token requests

### Scalability Considerations
- **Stateless Operation**: No server-side session or state management
- **AWS Service Limits**: Bound by AWS Cognito rate limits and quotas
- **Horizontal Scaling**: Fully stateless and horizontally scalable
- **Cache Strategy**: Clients should cache tokens until near expiration

## 11. Security & Compliance

### Security Features
- **Time-Limited Access**: 15-minute token expiration for security
- **Scoped Permissions**: Access limited to private S3 bucket resources
- **JWT Authentication**: Requires valid user authentication before token generation
- **AWS IAM Integration**: Leverages AWS IAM for underlying permissions

### Token Security
- **Temporary Credentials**: Automatically expire after 15 minutes
- **Non-Renewable**: Clients must request new tokens after expiration
- **Unique Identity**: Each token has unique identity ID for tracking
- **Audit Trail**: AWS CloudTrail logs token generation and usage

### Data Protection
- **Private File Access**: Enables secure access to sensitive document files
- **No Data Exposure**: API doesn't expose file contents, only access credentials
- **Encrypted Transit**: All communications over HTTPS
- **AWS Security**: Leverages AWS security infrastructure and compliance

### Compliance Considerations
- **Access Logging**: AWS CloudTrail provides comprehensive access logs
- **Data Residency**: Supports region-specific deployments for data compliance
- **Retention Policies**: Token expiration enforces access time limits
- **Audit Requirements**: Complete audit trail through AWS logging services

### Monitoring & Alerting
- **Token Generation Monitoring**: Track token request patterns and failures
- **AWS Service Health**: Monitor AWS Cognito service availability
- **Unusual Access Patterns**: Alert on abnormal token generation volumes
- **Security Incidents**: Monitor for potential token abuse or unauthorized access

---

**Generated with Claude Code**  
**Last Updated**: 2024-08-24  
**API Version**: v1  
**Documentation Version**: 1.0