# AWS Cognito Access Token Generation API - Contractor File Access

## Endpoint Overview

**Endpoint**: `GET /v1/contractors/access-tokens/cognito`  
**Purpose**: Generate AWS Cognito identity tokens for secure contractor file access operations  
**Business Context**: Provides time-limited, organization-scoped access tokens for mobile and web applications to securely interact with S3 private file resources within the construction workforce management system.

## Business Context & Use Cases

### Construction Industry File Security Requirements
- **625,000+ Active Workers**: Secure file access across massive construction workforce
- **Organizational Boundaries**: Each contractor organization maintains isolated file access through prefix-based security
- **Mobile-First Operations**: Field workers require secure file operations via mobile applications
- **Regulatory Compliance**: Construction document management requires audit trails and secure access controls
- **Document Types**: Business registration certificates, safety documents, work plans, risk assessments

### AWS Integration Architecture
- **Cognito Identity Federation**: Uses developer identity federation for organizational access control
- **S3 Private Bucket Operations**: Secure file upload/download for sensitive construction documents
- **Temporary Credentials**: 15-minute token lifetime for enhanced security
- **Prefix-Based Isolation**: `contractor/{contractorUUID}/*` access pattern ensures organizational data segregation

## Authentication & Authorization

### JWT User Authentication
- **Guard**: `JWTUserGuard`
- **Token Type**: Bearer JWT access token
- **Validation**: 
  - JWT signature verification using `JWT_SECRET`
  - Token expiration validation
  - User existence verification in database
  - Subject validation: `ACCESS_TOKEN`
  - Issuer validation against `HOST` environment variable

### Role-Based Access Control
- **Guard**: `RoleGuard` 
- **Required Roles**: 
  - `OWNER` - Full contractor access
  - `CO_OWNER` - Administrative access
  - `MANAGER` - Management access
  - `VIEWER` - Read-only access
- **Resource Validation**: Must have valid permissions for the specified contractor UUID
- **Hierarchy Strength**: 0 (direct resource access only)

### Additional Security Layers
- **Health Status Check**: `HealthStatusCheckGuard` validates system availability
- **Request Rate Limiting**: Throttling protection via Redis-based rate limiting
- **Audit Logging**: All token generation requests are logged with user context

## Request Specification

### HTTP Method & URL
```
GET /v1/contractors/access-tokens/cognito?uuid={contractorUUID}
```

### Headers
```http
Authorization: Bearer {jwt_access_token}
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | Yes | Contractor UUID for which to generate Cognito access token |

**Query Parameter Validation**:
- `uuid`: Must be a valid UUID string format
- Must correspond to an existing contractor in the system
- User must have appropriate role permissions for the contractor

### Request Example
```http
GET /v1/contractors/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000 HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

## Response Specification

### Success Response (200 OK)

**Content-Type**: `application/json`

**Response Schema**:
```typescript
{
  Region: string;           // AWS region for S3 operations
  Bucket: string;           // S3 private bucket name
  IdentityId: string;       // Cognito Identity ID for AWS SDK
  Token: string;            // Time-limited Cognito access token
  IdentityPoolId: string;   // Cognito Identity Pool ID
}
```

**Response Example**:
```json
{
  "Region": "ap-northeast-2",
  "Bucket": "hongtong-private-files",
  "IdentityId": "ap-northeast-2:12345678-1234-1234-1234-123456789012",
  "Token": "eyJraWQiOiJhcC1ub3J0aGVhc3QtMjoxMjM0NTY3OC0xMjM0LTEyMzQtMTIzNC0xMjM0NTY3ODkwMTIiLCJ0eXAiOiJKV1MiLCJhbGciOiJSUzI1NiJ9...",
  "IdentityPoolId": "ap-northeast-2:87654321-4321-4321-4321-210987654321"
}
```

### AWS Token Properties

| Property | Description | Security Implications |
|----------|-------------|----------------------|
| `Region` | AWS region (ap-northeast-2) | Geographically isolated resources |
| `Bucket` | Private S3 bucket name | Contains sensitive construction documents |
| `IdentityId` | Unique Cognito identity | Temporary identity for AWS operations |
| `Token` | OpenID token | 15-minute expiration, organization-scoped |
| `IdentityPoolId` | Cognito pool identifier | Identity federation configuration |

## AWS Cognito Integration Details

### Developer Identity Federation
```typescript
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: process.env.COG_IDENTITY_POOL_ID,
  Logins: {
    [cognitoDevProviderName]: `${contractorUUID}/${CONTRACTOR_PREFIX}`
  },
  TokenDuration: 15 * 60 // 15 minutes in seconds
});
```

### Access Pattern & Security Model
- **Organizational Prefix**: `contractor/{contractorUUID}/*`
- **S3 Policy**: IAM policies restrict access to prefix-matched resources only
- **Token Scope**: Limited to contractor-specific file operations
- **Cross-Organization Protection**: Cannot access other contractor files

### File Operation Capabilities
With the generated token, applications can perform:
- **Upload**: Construction documents, certificates, safety reports
- **Download**: Existing contractor files with proper permissions
- **List**: Files within contractor's organizational boundary
- **Delete**: Authorized file removal operations

## Error Handling

### Authentication Errors

#### 400 Bad Request - Invalid Token
```json
{
  "message": "Bad Request. Invalid authorization",
  "type": "COMMON_MEMBER"
}
```

#### 401 Unauthorized - Token Expired
```json
{
  "message": "Unauthorized request. Token expired",
  "type": "COMMON_MEMBER"
}
```

### Authorization Errors

#### 403 Forbidden - Insufficient Role
```json
{
  "message": "Forbidden. Insufficient permissions for contractor resource",
  "statusCode": 403
}
```

### Validation Errors

#### 400 Bad Request - Invalid UUID
```json
{
  "message": "Bad Request. Invalid contractor UUID format",
  "statusCode": 400
}
```

#### 404 Not Found - Contractor Not Found
```json
{
  "message": "Not Found. Contractor does not exist",
  "statusCode": 404
}
```

### AWS Service Errors

#### 500 Internal Server Error - Cognito Failure
```json
{
  "message": "Internal Server Error. AWS Cognito service unavailable",
  "statusCode": 500
}
```

#### 503 Service Unavailable - System Maintenance
```json
{
  "message": "Service temporarily unavailable",
  "statusCode": 503
}
```

## Integration Examples

### Mobile Application Integration
```javascript
// React Native / Mobile App
const getContractorCognitoToken = async (contractorUUID, accessToken) => {
  try {
    const response = await fetch(
      `/v1/contractors/access-tokens/cognito?uuid=${contractorUUID}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const cognitoCredentials = await response.json();
    
    // Configure AWS SDK with temporary credentials
    AWS.config.update({
      region: cognitoCredentials.Region,
      credentials: new AWS.CognitoIdentityCredentials({
        IdentityPoolId: cognitoCredentials.IdentityPoolId,
        IdentityId: cognitoCredentials.IdentityId,
        Logins: {
          'cognito-identity.amazonaws.com': cognitoCredentials.Token
        }
      })
    });
    
    return cognitoCredentials;
  } catch (error) {
    console.error('Failed to obtain Cognito token:', error);
    throw error;
  }
};

// Upload contractor document
const uploadContractorDocument = async (file, contractorUUID) => {
  const credentials = await getContractorCognitoToken(contractorUUID, userToken);
  
  const s3 = new AWS.S3({
    region: credentials.Region,
    credentials: AWS.config.credentials
  });
  
  const uploadParams = {
    Bucket: credentials.Bucket,
    Key: `contractor/${contractorUUID}/documents/${file.name}`,
    Body: file.data,
    ContentType: file.type
  };
  
  return await s3.upload(uploadParams).promise();
};
```

### Web Application Integration
```typescript
// TypeScript Web Application
interface CognitoCredentials {
  Region: string;
  Bucket: string;
  IdentityId: string;
  Token: string;
  IdentityPoolId: string;
}

class ContractorFileService {
  private async getCognitoToken(contractorUUID: string): Promise<CognitoCredentials> {
    const response = await this.httpClient.get(
      `/v1/contractors/access-tokens/cognito?uuid=${contractorUUID}`,
      {
        headers: { Authorization: `Bearer ${this.accessToken}` }
      }
    );
    
    return response.data;
  }
  
  async downloadContractorFile(contractorUUID: string, fileKey: string): Promise<Blob> {
    const credentials = await this.getCognitoToken(contractorUUID);
    
    // Configure AWS SDK
    const s3Client = new S3Client({
      region: credentials.Region,
      credentials: fromCognitoIdentityPool({
        clientConfig: { region: credentials.Region },
        identityPoolId: credentials.IdentityPoolId,
        logins: {
          'cognito-identity.amazonaws.com': credentials.Token
        }
      })
    });
    
    const command = new GetObjectCommand({
      Bucket: credentials.Bucket,
      Key: `contractor/${contractorUUID}/${fileKey}`
    });
    
    const response = await s3Client.send(command);
    return response.Body as Blob;
  }
}
```

## Security Best Practices

### Token Lifecycle Management
1. **Short Expiration**: 15-minute token lifetime minimizes exposure window
2. **Just-in-Time Generation**: Generate tokens only when file operations are needed
3. **Secure Storage**: Never persist Cognito tokens in local storage
4. **Automatic Refresh**: Implement token refresh logic before expiration

### Access Control Validation
1. **Role Verification**: Always validate user roles before token generation
2. **Resource Ownership**: Ensure user has legitimate access to contractor resources
3. **Audit Logging**: Log all token generation events for compliance
4. **Rate Limiting**: Implement client-side request throttling

### Error Handling Best Practices
1. **Graceful Degradation**: Handle AWS service outages gracefully
2. **User Feedback**: Provide clear error messages for authentication failures
3. **Retry Logic**: Implement exponential backoff for transient failures
4. **Security Logging**: Log security-relevant errors for monitoring

## Related Endpoints & AWS Services

### Related API Endpoints
- `GET /v1/contractors/back-office/access-tokens/cognito` - Back-office admin token generation
- `GET /v1/partner-companies/access-tokens/cognito` - Partner company file access
- `GET /v1/tong-places/access-tokens/cognito` - Construction site file access
- `GET /v1/documents/all-private-files/access-tokens/cognito` - Document-specific access

### AWS Service Integration
- **Amazon Cognito Identity**: Developer identity federation
- **Amazon S3**: Private file storage and retrieval
- **AWS IAM**: Access policy enforcement
- **AWS CloudTrail**: API call auditing
- **AWS CloudWatch**: Token usage monitoring

### System Dependencies
- **JWT Authentication System**: User session management
- **Role-Based Access Control**: Permission validation
- **MySQL Database**: User and contractor data
- **Redis Cache**: Rate limiting and session storage
- **Audit Logging System**: Compliance and security monitoring

## Performance & Monitoring

### Expected Performance
- **Token Generation**: < 500ms typical response time
- **Concurrent Requests**: Supports high-volume mobile app usage
- **Cache Utilization**: Redis-based optimization for frequent requests

### Monitoring Metrics
- Token generation success/failure rates
- AWS Cognito API latency
- Authentication failure patterns
- Role-based access denial rates
- File operation audit trails

### Scaling Considerations
- **Mobile App Usage**: Designed for 625,000+ worker mobile applications
- **Peak Load Handling**: Construction shift changes create traffic spikes
- **Geographic Distribution**: Multi-region AWS deployment support
- **Disaster Recovery**: Cross-region failover capabilities