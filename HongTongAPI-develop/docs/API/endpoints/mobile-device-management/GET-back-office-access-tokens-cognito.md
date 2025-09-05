# Get General Back-Office AWS Cognito Access Tokens

**Endpoint:** `GET /back-office/access-tokens/cognito`

**Description:** Generates AWS Cognito temporary access tokens for general back-office administrative operations, providing system-wide administrative access to construction site transactions, approvals, and management functions through mobile applications.

## Business Context

This endpoint serves as the primary AWS access mechanism for back-office administrative mobile applications, enabling system administrators, project managers, and compliance officers to securely access construction site data, transaction records, and administrative resources from mobile devices.

**Korean Market Context:**
- Supports Korean construction industry regulatory compliance requirements
- Enables mobile access for government compliance officers and regulatory inspectors
- Integrates with Korean construction project approval and oversight systems

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT Back-Office Admin Token (`JWTBackOfficeAdminGuard`)
- **Scope:** System-wide back-office administrative operations
- **Rate Limiting:** Standard throttling with AWS Cognito rate limits

**Required Headers:**
```http
Authorization: Bearer <back-office-admin-jwt-token>
Content-Type: application/json
```

**Administrative Access Level:**
- **System Administrator**: Full system-wide AWS access
- **Project Manager**: Project-specific AWS resource access
- **Compliance Officer**: Audit and compliance data access
- **Operations Manager**: Operational data and metrics access

## Request Specification

### HTTP Method
```http
GET /back-office/access-tokens/cognito?uuid={resourceUUID}
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | Yes | Resource UUID (CreateTongPlaceTransaction, TongPlace, or other administrative resource) |

### Request Example
```http
GET /back-office/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Validation Rules

- **uuid**: Must be valid UUID v4 format
- **JWT Token**: Must be valid back-office administrative token with system privileges
- **Resource Access**: Must have appropriate permissions for the specified resource UUID

## Response Specification

### Success Response (200 OK)

```json
{
  "Token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2N...",
  "IdentityId": "ap-northeast-2:99887766-5544-3322-1100-abcdefghijkl",
  "Credentials": {
    "AccessKeyId": "ASIAV4ONGLCLK7EXAMPLE",
    "SecretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    "SessionToken": "IQoJb3JpZ2luX2VjEAoaCXVzLWV...",
    "Expiration": "2024-08-28T13:15:00.000Z"
  },
  "bucket": "hongtong-private-files",
  "region": "ap-northeast-2",
  "prefix": "back-office/123e4567-e89b-12d3-a456-426614174000/"
}
```

### Response Schema

```typescript
interface BackOfficeCognitoTokenResponse {
  Token: string;                    // OpenID Connect token for system-wide access
  IdentityId: string;              // AWS Cognito Identity Pool ID (system-wide scope)
  Credentials: {
    AccessKeyId: string;           // Temporary AWS access key (system-wide permissions)
    SecretKey: string;             // Temporary AWS secret key
    SessionToken: string;          // AWS session token with system-wide scope
    Expiration: string;            // Token expiration timestamp (ISO 8601)
  };
  bucket: string;                  // S3 bucket name for back-office file access
  region: string;                  // AWS region
  prefix: string;                  // S3 key prefix for back-office resources
}
```

### Error Responses

#### 400 Bad Request - Invalid UUID
```json
{
  "statusCode": 400,
  "message": "Bad Request Invalid resource UUID format",
  "error": "Bad Request"
}
```

#### 401 Unauthorized - Invalid Back-Office Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized Invalid back-office system token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient System Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient back-office system permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found - Resource Not Found
```json
{
  "statusCode": 404,
  "message": "Administrative resource not found",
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

1. **System-Wide Authentication Validation**
   - Validates back-office system JWT token authenticity and expiration
   - Extracts administrative user identity with system-wide permissions
   - Verifies system health and administrative access status

2. **System-Wide Authorization Check**
   - Validates resource UUID parameter format
   - Verifies user has required back-office system permissions
   - Confirms user has administrative access to system-wide resources

3. **System-Wide AWS Cognito Token Generation**
   - Retrieves AWS Cognito configuration for system-wide administrative access
   - Constructs system-wide administrative identity mapping using CREATE_TONG_PLACE_TRANSACTION_PREFIX
   - Generates OpenID Connect token with 15-minute expiration and system-wide scope

4. **System-Wide AWS Credentials Creation**
   - Creates temporary AWS credentials with system-wide administrative permissions
   - Assigns comprehensive IAM permissions for back-office operations
   - Sets 15-minute token duration with system-wide access scope

5. **System-Wide Response Assembly**
   - Packages Cognito token and system-wide AWS credentials
   - Includes S3 bucket information with back-office access prefix
   - Returns complete system-wide authentication package

## AWS Integration Architecture

### System-Wide Cognito Identity Pool Configuration

```yaml
System-Wide Identity Pool Settings:
  - Pool ID: ap-northeast-2:system-1234-efgh-5678-ijkl-9012mnopqrst
  - Developer Provider: hongtong.backoffice.system.auth
  - Token Duration: 900 seconds (15 minutes)
  - System-Wide Scope: Enabled
  - Administrative Permissions: Full back-office access
```

### System-Wide IAM Role Permissions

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
        "s3:DeleteObject",
        "s3:ListBucket",
        "s3:GetObjectAcl",
        "s3:PutObjectAcl",
        "s3:GetBucketPolicy",
        "s3:PutBucketPolicy"
      ],
      "Resource": [
        "arn:aws:s3:::hongtong-private-files/back-office/*",
        "arn:aws:s3:::hongtong-private-files/create-tong-place-transactions/*",
        "arn:aws:s3:::hongtong-private-files/system-admin/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListAllMyBuckets",
        "s3:GetBucketLocation",
        "s3:GetAccountPublicAccessBlock"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudwatch:GetMetricStatistics",
        "cloudwatch:ListMetrics",
        "cloudwatch:DescribeAlarms",
        "logs:DescribeLogGroups",
        "logs:DescribeLogStreams"
      ],
      "Resource": "*"
    }
  ]
}
```

## Mobile Administrative System Integration

### System-Wide Administrative Dashboard

```kotlin
// Configure system-wide AWS credentials for back-office
val systemCredentialsProvider = CognitoCredentialsProvider(
    identityPoolId = "ap-northeast-2:system-1234...",
    region = Regions.AP_NORTHEAST_2
)

// System-wide S3 client for administrative operations
val systemS3Client = AmazonS3Client(systemCredentialsProvider)

// Access system-wide administrative documents
val systemObjectRequest = GetObjectRequest(
    bucketName, 
    "back-office/${resourceUUID}/compliance-reports/report.pdf"
)
val systemS3Object = systemS3Client.getObject(systemObjectRequest)
```

### System-Wide iOS Integration

```swift
// Configure system-wide AWS Cognito for back-office operations
let systemCredentialsProvider = AWSCognitoCredentialsProvider(
    regionType: .APNortheast2,
    identityPoolId: "ap-northeast-2:system-1234..."
)

// System-wide S3 configuration for administrative access
let systemConfiguration = AWSServiceConfiguration(
    region: .APNortheast2,
    credentialsProvider: systemCredentialsProvider
)
AWSS3.register(with: systemConfiguration!, forKey: "system-admin-s3")

// System-wide file operations
let systemS3 = AWSS3.s3(forKey: "system-admin-s3")
```

## System-Wide Security Implementation

### System-Wide Security Features

- **Comprehensive Permissions**: System-wide AWS access with full administrative IAM roles
- **System-Wide Audit**: All back-office operations logged with comprehensive detail
- **Cross-Resource Access**: Administrative data access across all system resources
- **System-Wide Monitoring**: Real-time monitoring of all system token usage

### System-Wide Data Protection

- **System-Wide Resource Access**: Administrative data across all S3 prefixes
- **Comprehensive Access Logging**: Full audit trail for all administrative operations
- **System-Wide Encryption**: Enhanced encryption for all sensitive administrative data
- **Regulatory Compliance**: Korean construction industry regulatory compliance support

## Performance Considerations

- **System-Wide Token Caching**: Back-office systems should cache administrative tokens
- **Cross-Resource Operations**: System-wide operations may have higher latency due to scope
- **System-Wide Monitoring**: Enhanced monitoring for all system resource usage
- **Administrative Batch Processing**: Group system-wide operations for optimal performance

## Monitoring & Analytics

- **System-Wide Token Usage**: Track back-office system token generation patterns
- **Cross-Resource S3 Access**: Monitor system-wide file access operations
- **System-Wide Error Rates**: Comprehensive error tracking for back-office operations
- **Performance Metrics**: System-wide operation latency and resource impact

## Development Notes

- System-wide tokens provide the highest level of AWS permissions for back-office operations
- Back-office system access is logged with the most comprehensive detail for compliance
- Integration with Korean construction industry system-wide compliance requirements
- Administrative mobile applications should implement the highest security measures

---

**Related Endpoints:**
- `GET /contractors/back-office/access-tokens/cognito` - Contractor-specific back-office access
- `GET /create-tong-places-transaction/back-office/search` - Back-office transaction search
- `GET /create-tong-places-transaction/back-office/find-count` - Back-office analytics

**AWS Services:**
- AWS Cognito Identity Pools (System-Wide Administrative)
- AWS STS (Security Token Service - System-Wide Enhanced)
- AWS S3 (System-wide administrative file storage)
- AWS IAM (System-wide role-based access control)
- AWS CloudWatch (System-wide monitoring and logging)

**Last Updated:** 2024-08-28
**API Version:** 1.0
**System Administrative SDK Compatibility:** Android AWS SDK 2.x (System-Wide), iOS AWS SDK 2.x (System-Wide)