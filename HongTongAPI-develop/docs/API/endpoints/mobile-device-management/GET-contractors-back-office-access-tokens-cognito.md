# Get Contractor Back-Office AWS Cognito Access Tokens

**Endpoint:** `GET /contractors/back-office/access-tokens/cognito`

**Description:** Generates AWS Cognito temporary access tokens for contractor back-office administrators, enabling secure access to contractor resources from administrative mobile applications and management dashboards.

## Business Context

This endpoint provides administrative-level AWS access for back-office operations, allowing contractor managers and administrators to access sensitive contractor data, financial documents, and operational metrics through secure mobile applications. It supports the administrative workflow for construction project oversight.

**Korean Market Context:**
- Supports Korean construction management hierarchy with clear administrative roles
- Enables mobile access for construction site supervisors and project managers
- Integrates with Korean business compliance systems for administrative oversight

## Authentication & Authorization

- **Authentication Required:** Yes
- **Authorization:** JWT Back-Office Admin Token (`JWTBackOfficeAdminGuard`) + Role-Based Access Control (`RoleGuard`)
- **Required Roles:** Contractor with roles: `OWNER`, `CO_OWNER`, `MANAGER`, `VIEWER`
- **Scope:** Back-office administrative operations only
- **Rate Limiting:** Standard throttling with AWS Cognito rate limits

**Required Headers:**
```http
Authorization: Bearer <back-office-jwt-token>
Content-Type: application/json
```

**Administrative Role Hierarchy:**
- **OWNER**: Full administrative access to contractor resources
- **CO_OWNER**: Shared administrative privileges with full AWS access
- **MANAGER**: Management-level access to operational data
- **VIEWER**: Read-only access to contractor administrative information

## Request Specification

### HTTP Method
```http
GET /contractors/back-office/access-tokens/cognito?uuid={contractorUUID}
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | Yes | Contractor UUID for administrative token generation |

### Request Example
```http
GET /contractors/back-office/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Validation Rules

- **uuid**: Must be valid UUID v4 format
- **JWT Token**: Must be valid back-office administrative token
- **Role Verification**: User must have appropriate contractor administrative role
- **Administrative Access**: Restricted to back-office administrative operations

## Response Specification

### Success Response (200 OK)

```json
{
  "Token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2N...",
  "IdentityId": "ap-northeast-2:87654321-4321-4321-4321-210987654321",
  "Credentials": {
    "AccessKeyId": "ASIAV4ONGLCLK7EXAMPLE",
    "SecretKey": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    "SessionToken": "IQoJb3JpZ2luX2VjEAoaCXVzLWV...",
    "Expiration": "2024-08-28T13:15:00.000Z"
  },
  "bucket": "hongtong-private-files",
  "region": "ap-northeast-2",
  "prefix": "contractors/123e4567-e89b-12d3-a456-426614174000/admin/"
}
```

### Response Schema

```typescript
interface BackOfficeCognitoAccessTokenResponse {
  Token: string;                    // OpenID Connect token for back-office access
  IdentityId: string;              // AWS Cognito Identity Pool ID (admin scope)
  Credentials: {
    AccessKeyId: string;           // Temporary AWS access key (elevated permissions)
    SecretKey: string;             // Temporary AWS secret key
    SessionToken: string;          // AWS session token with admin scope
    Expiration: string;            // Token expiration timestamp (ISO 8601)
  };
  bucket: string;                  // S3 bucket name for administrative file access
  region: string;                  // AWS region
  prefix: string;                  // S3 key prefix for administrative contractor resources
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

#### 401 Unauthorized - Invalid Back-Office Token
```json
{
  "statusCode": 401,
  "message": "Unauthorized Invalid back-office administrative token",
  "error": "Unauthorized"
}
```

#### 403 Forbidden - Insufficient Administrative Permissions
```json
{
  "statusCode": 403,
  "message": "Forbidden Insufficient back-office permissions",
  "error": "Forbidden"
}
```

#### 404 Not Found - Contractor Not Found
```json
{
  "statusCode": 404,
  "message": "Contractor not found for administrative access",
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

1. **Back-Office Authentication Validation**
   - Validates back-office JWT token authenticity and expiration
   - Extracts administrative user identity and elevated permissions
   - Verifies system health and administrative access status

2. **Administrative Authorization Check**
   - Validates contractor UUID parameter format
   - Verifies user has required back-office contractor administrative role
   - Confirms user has administrative access to specified contractor

3. **Administrative AWS Cognito Token Generation**
   - Retrieves AWS Cognito configuration for administrative access
   - Constructs contractor-specific administrative identity mapping
   - Generates OpenID Connect token with 15-minute expiration and elevated scope

4. **Elevated AWS Credentials Creation**
   - Creates temporary AWS credentials with administrative permissions
   - Assigns enhanced IAM permissions for back-office operations
   - Sets 15-minute token duration with elevated access scope

5. **Administrative Response Assembly**
   - Packages Cognito token and elevated AWS credentials
   - Includes S3 bucket information with administrative access prefix
   - Returns complete administrative authentication package

## AWS Integration Architecture

### Administrative Cognito Identity Pool Configuration

```yaml
Administrative Identity Pool Settings:
  - Pool ID: ap-northeast-2:admin-1234-efgh-5678-ijkl-9012mnopqrst
  - Developer Provider: hongtong.contractor.admin.auth
  - Token Duration: 900 seconds (15 minutes)
  - Administrative Scope: Enabled
  - Enhanced Permissions: Back-office operations
```

### Enhanced IAM Role Permissions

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
        "s3:PutObjectAcl"
      ],
      "Resource": [
        "arn:aws:s3:::hongtong-private-files/contractors/${aws:userid}/*",
        "arn:aws:s3:::hongtong-private-files/contractors/${aws:userid}/admin/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetBucketLocation",
        "s3:ListAllMyBuckets"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudwatch:GetMetricStatistics",
        "cloudwatch:ListMetrics"
      ],
      "Resource": "*"
    }
  ]
}
```

## Mobile Administrative App Integration

### Administrative Dashboard SDK

```kotlin
// Configure enhanced AWS credentials for back-office
val adminCredentialsProvider = CognitoCredentialsProvider(
    identityPoolId = "ap-northeast-2:admin-1234...",
    region = Regions.AP_NORTHEAST_2
)

// Enhanced S3 client for administrative operations
val adminS3Client = AmazonS3Client(adminCredentialsProvider)

// Access administrative contractor documents
val adminObjectRequest = GetObjectRequest(
    bucketName, 
    "contractors/${contractorUUID}/admin/financial-reports/report.pdf"
)
val adminS3Object = adminS3Client.getObject(adminObjectRequest)
```

### Administrative iOS Integration

```swift
// Configure enhanced AWS Cognito for back-office operations
let adminCredentialsProvider = AWSCognitoCredentialsProvider(
    regionType: .APNortheast2,
    identityPoolId: "ap-northeast-2:admin-1234..."
)

// Enhanced S3 configuration for administrative access
let adminConfiguration = AWSServiceConfiguration(
    region: .APNortheast2,
    credentialsProvider: adminCredentialsProvider
)
AWSS3.register(with: adminConfiguration!, forKey: "contractor-admin-s3")

// Administrative file operations
let adminS3 = AWSS3.s3(forKey: "contractor-admin-s3")
```

## Administrative Security Implementation

### Enhanced Security Features

- **Elevated Permissions**: Administrative-level AWS access with enhanced IAM roles
- **Administrative Audit**: All back-office operations logged with enhanced detail
- **Segregated Access**: Administrative data separated from standard contractor access
- **Enhanced Monitoring**: Real-time monitoring of administrative token usage

### Administrative Data Protection

- **Administrative Resource Isolation**: Back-office data in dedicated S3 prefixes
- **Enhanced Access Logging**: Comprehensive audit trail for administrative operations
- **Administrative Encryption**: Enhanced encryption for sensitive administrative data
- **Compliance Reporting**: Korean regulatory compliance reporting capabilities

## Performance Considerations

- **Administrative Token Caching**: Back-office apps should cache administrative tokens
- **Elevated Operations**: Administrative operations may have higher latency
- **Resource Monitoring**: Enhanced monitoring for administrative resource usage
- **Administrative Batch Processing**: Group administrative operations for efficiency

## Monitoring & Analytics

- **Administrative Token Usage**: Track back-office token generation patterns
- **Administrative S3 Access**: Monitor elevated file access operations
- **Administrative Error Rates**: Enhanced error tracking for back-office operations
- **Performance Metrics**: Administrative operation latency and system impact

## Development Notes

- Administrative tokens provide elevated AWS permissions compared to standard contractor tokens
- Back-office access is logged with enhanced detail for compliance and audit purposes
- Integration with Korean construction industry administrative compliance requirements
- Administrative mobile apps should implement enhanced security measures

---

**Related Endpoints:**
- `GET /contractors/access-tokens/cognito` - Standard contractor Cognito access
- `GET /back-office/access-tokens/cognito` - General back-office Cognito access
- Administrative contractor management endpoints

**AWS Services:**
- AWS Cognito Identity Pools (Administrative)
- AWS STS (Security Token Service - Enhanced)
- AWS S3 (Private administrative file storage)
- AWS IAM (Enhanced role-based access control)
- AWS CloudWatch (Administrative monitoring)

**Last Updated:** 2024-08-28
**API Version:** 1.0
**Administrative SDK Compatibility:** Android AWS SDK 2.x (Enhanced), iOS AWS SDK 2.x (Enhanced)