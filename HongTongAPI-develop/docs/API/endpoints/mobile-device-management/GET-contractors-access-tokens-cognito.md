# Get Contractor AWS Cognito Access Tokens

**Endpoint:** `GET /contractors/access-tokens/cognito`

**Description:** Generates AWS Cognito temporary access tokens for contractor mobile authentication, enabling secure access to private file storage and AWS services from mobile applications. Provides federated identity management for construction contractors.

## Business Context

This endpoint enables contractors to securely access construction site documents, images, and sensitive files stored in AWS S3 through mobile applications. It bridges the gap between internal authentication and AWS services, providing seamless mobile access to construction resources.

**Korean Market Context:**
- Supports Korean construction industry compliance requirements for secure document access
- Enables mobile-first workflow for field contractors using smartphones and tablets
- Integrates with Korean business registration validation systems

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT User Token (`JWTUserGuard`) + Role-Based Access Control (`RoleGuard`)
- **Required Roles:** Contractor with roles: `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER`
- **Scope:** Contractor organization members only
- **Rate Limiting:** Standard throttling with AWS Cognito rate limits

**Required Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Role Hierarchy:**
- **OWNER**: Full contractor access and AWS resource management
- **CO_OWNER**: Shared ownership privileges with AWS access
- **MANAGER**: Management-level access to contractor resources
- **VIEWER**: Read-only access to contractor files and data

## Request Specification

### HTTP Method
```http
GET /contractors/access-tokens/cognito?uuid={contractorUUID}
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | Yes | Contractor UUID for token generation |

### Request Example
```http
GET /contractors/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Validation Rules

- **uuid**: Must be valid UUID v4 format
- **JWT Token**: Must contain valid contractor permissions
- **Role Verification**: User must have appropriate contractor role
- **Contractor Association**: User must be associated with the specified contractor

## Response Specification

### Success Response (200 OK)

```json
{
  "Token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2N...",
  "IdentityId": "ap-northeast-2:12345678-1234-1234-1234-123456789012",
  "Credentials": {
    "AccessKeyId": "ASIAV4ONGLCLK7EXAMPLE",
    "SecretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    "SessionToken": "IQoJb3JpZ2luX2VjEAoaCXVzLWV...",
    "Expiration": "2024-08-28T13:15:00.000Z"
  },
  "bucket": "hongtong-private-files",
  "region": "ap-northeast-2",
  "prefix": "contractors/123e4567-e89b-12d3-a456-426614174000/"
}
```

### Response Schema

```typescript
interface CognitoAccessTokenResponse {
  Token: string;                    // OpenID Connect token
  IdentityId: string;              // AWS Cognito Identity Pool ID
  Credentials: {
    AccessKeyId: string;           // Temporary AWS access key
    SecretKey: string;             // Temporary AWS secret key
    SessionToken: string;          // AWS session token
    Expiration: string;            // Token expiration timestamp (ISO 8601)
  };
  bucket: string;                  // S3 bucket name for file access
  region: string;                  // AWS region
  prefix: string;                  // S3 key prefix for contractor resources
}
```

### Error Responses

#### 400 Bad Request - Invalid UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request Invalid UUID format",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid JWT
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient contractor permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found - Contractor Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found",
  "error": "Not Found"
}
```

#### 503 Service Unavailable - AWS Service Error
```json
{
  "statusCode": 503,
  "message": "AWS Cognito service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

1. **Authentication Validation**
   - Validates JWT token authenticity and expiration
   - Extracts user identity and permissions from token
   - Verifies system health status

2. **Authorization Check**
   - Validates contractor UUID parameter format
   - Verifies user has required contractor role permissions
   - Confirms user association with specified contractor

3. **AWS Cognito Token Generation**
   - Retrieves AWS Cognito configuration (Identity Pool ID, Developer Provider Name)
   - Constructs contractor-specific identity mapping
   - Generates OpenID Connect token with 15-minute expiration

4. **AWS Credentials Creation**
   - Creates temporary AWS credentials using STS
   - Assigns appropriate IAM permissions for contractor resources
   - Sets 15-minute token duration for security

5. **Response Assembly**
   - Packages Cognito token and AWS credentials
   - Includes S3 bucket information and access prefix
   - Returns complete authentication package for mobile SDK

## AWS Integration Architecture

### Cognito Identity Pool Configuration

```yaml
Identity Pool Settings:
  - Pool ID: ap-northeast-2:abcd1234-efgh-5678-ijkl-9012mnopqrst
  - Developer Provider: hongtong.contractor.auth
  - Token Duration: 900 seconds (15 minutes)
  - Refresh Enabled: No (regenerate via API)
```

### IAM Role Permissions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::hongtong-private-files/contractors/${aws:userid}/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket"
      ],
      "Resource": "arn:aws:s3:::hongtong-private-files",
      "Condition": {
        "StringLike": {
          "s3:prefix": "contractors/${aws:userid}/*"
        }
      }
    }
  ]
}
```

## Mobile SDK Integration

### Android AWS SDK Integration

```kotlin
// Configure AWS Cognito credentials provider
val credentialsProvider = CognitoCredentialsProvider(
    identityPoolId = "ap-northeast-2:abcd1234...",
    region = Regions.AP_NORTHEAST_2
)

// Use credentials for S3 access
val s3Client = AmazonS3Client(credentialsProvider)

// Download contractor documents
val getObjectRequest = GetObjectRequest(bucketName, objectKey)
val s3Object = s3Client.getObject(getObjectRequest)
```

### iOS AWS SDK Integration

```swift
// Configure AWS Cognito identity provider
let credentialsProvider = AWSCognitoCredentialsProvider(
    regionType: .APNortheast2,
    identityPoolId: "ap-northeast-2:abcd1234..."
)

// Configure S3 client
let configuration = AWSServiceConfiguration(
    region: .APNortheast2,
    credentialsProvider: credentialsProvider
)
AWSS3.register(with: configuration!, forKey: "contractor-s3")

// Access contractor files
let s3 = AWSS3.s3(forKey: "contractor-s3")
```

## Security Implementation

### Token Security Features

- **Short Expiration**: 15-minute token lifetime limits exposure risk
- **Scoped Access**: Contractor-specific S3 prefix restrictions
- **Identity Mapping**: Secure contractor UUID to AWS identity mapping
- **Role Validation**: Multi-layer permission verification

### Data Protection

- **Resource Isolation**: Contractor data separated by S3 prefixes
- **Access Logging**: All S3 operations logged and monitored
- **Encryption**: S3 objects encrypted at rest and in transit
- **Audit Trail**: Complete access history maintained

## Performance Considerations

- **Token Caching**: Mobile apps should cache tokens until expiration
- **Refresh Strategy**: Request new tokens before expiration
- **Batch Operations**: Group file operations to maximize token usage
- **Regional Optimization**: ap-northeast-2 region for Korean market latency

## Monitoring & Analytics

- **Token Usage**: Track token generation and expiration patterns
- **S3 Access Patterns**: Monitor file access frequency and types
- **Error Rates**: AWS service integration error tracking
- **Performance Metrics**: Token generation latency monitoring

## Development Notes

- Tokens are single-use and cannot be refreshed - new tokens must be requested
- S3 access is limited to contractor-specific prefixes for data isolation
- Integration with Korean business compliance requirements for document security
- Mobile apps should implement graceful token expiration handling

---

**Related Endpoints:**
- `GET /contractors/back-office/access-tokens/cognito` - Back-office Cognito access
- `GET /contractors/infos` - Contractor information management
- `POST /contractors/logo-img/{contractorUUID}` - Contractor branding

**AWS Services:**
- AWS Cognito Identity Pools
- AWS STS (Security Token Service)
- AWS S3 (Private file storage)
- AWS IAM (Role-based access control)

**Last Updated:** 2024-08-28
**API Version:** 1.0
**AWS SDK Compatibility:** Android AWS SDK 2.x, iOS AWS SDK 2.x