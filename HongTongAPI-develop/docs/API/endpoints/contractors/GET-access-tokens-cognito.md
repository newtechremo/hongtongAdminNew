# GET /v1/contractors/access-tokens/cognito

## Overview | 개요

**AWS Cognito 인증 토큰 발급 API** - Critical authentication endpoint for generating AWS Cognito access tokens specifically for contractor file access. This endpoint enables secure access to private S3 resources and document storage while maintaining strict contractor-level access controls and audit compliance.

**시공사용 AWS Cognito 액세스 토큰 발급 API입니다.** 안전한 문서 관리 및 파일 스토리지 운영을 위해 AWS S3에 대한 인증된 액세스를 제공하며, 보안 규정 준수를 유지합니다.

## Technical Specification

- **Controller**: `ContractorsController`
- **Route**: `GET /v1/contractors/access-tokens/cognito`
- **Method**: `GET`
- **Authentication**: ✅ Required (`JWTUserGuard`)
- **Authorization**: ✅ Role-based access control with contractor permissions
- **Guards**: `HealthStatusCheckGuard`, `JWTUserGuard`, `RoleGuard`
- **Roles**: OWNER, CO_OWNER, MANAGER, VIEWER (hierarchyStrength: 0)
- **Content-Type**: `application/json`

## Business Logic | 비즈니스 로직

### Core Functionality
This endpoint generates temporary AWS Cognito developer identity tokens for contractor access to:

- **Private Document Storage**: Access to contractor-specific documents in S3
- **Safety Certificates**: Critical safety and compliance document access
- **Project Documentation**: Construction plans, permits, and regulatory files
- **Audit Trail Management**: Secure access logging for compliance tracking

### Korean Construction Industry Context
건설업계 시공사의 보안 문서 접근을 위한 핵심 인증 시스템:
- **시공사별 격리된 액세스**: Each contractor has isolated S3 access permissions
- **안전 문서 관리**: Secure access to safety certificates and compliance documents
- **프로젝트 파일 보안**: Protected access to construction plans and sensitive project data
- **규정 준수 감사**: Complete audit trail for regulatory compliance requirements

### AWS Integration Architecture

#### Cognito Identity Pool Configuration
```typescript
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: process.env.COG_IDENTITY_POOL_ID,
  Logins: {
    [cognitoDevProviderName]: `${query.uuid}/${CONTRACTOR_PREFIX}`,
  },
  TokenDuration: 15 * 60, // 15 minutes
});
```

#### Security Implementation
- **Developer Identity Provider**: Custom authentication with contractor UUID prefix
- **Token Expiration**: Short-lived tokens (15 minutes) for security
- **S3 Bucket Isolation**: Contractor-specific S3 access patterns
- **Regional Configuration**: Asia-Pacific (Seoul) region optimization

## Request Specification

### HTTP Request
```http
GET /v1/contractors/access-tokens/cognito?uuid=CONTRACTOR_UUID HTTP/1.1
Host: api.hongtong.com
Authorization: Bearer JWT_TOKEN
Content-Type: application/json
```

### Query Parameters
```typescript
interface GetCognitoTokenWithUUIDDto {
  uuid: string;  // Required: Contractor UUID for resource access
}
```

#### Parameter Details
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | ✅ Yes | Contractor UUID for which to generate Cognito token |

### Request Headers
```http
Authorization: Bearer JWT_ACCESS_TOKEN
Content-Type: application/json
Accept: application/json
```

### Authentication Requirements
- **Valid JWT Token**: Must include valid contractor authentication
- **Role Permission**: Must have contractor access (OWNER, CO_OWNER, MANAGER, VIEWER)
- **Resource Access**: Token requestor must have permission to access the specified contractor UUID

## Response Specification

### Success Response (200 OK)
```typescript
interface GetCognitoIdentityResponse {
  IdentityId: string;       // AWS Cognito Identity ID
  Token: string;            // Temporary Cognito access token
  Region: string;           // AWS S3 region (ap-northeast-2)
  Bucket: string;           // Private S3 bucket name
  IdentityPoolId: string;   // AWS Cognito Identity Pool ID
}
```

### Response Example
```json
{
  "IdentityId": "ap-northeast-2:12345678-1234-1234-1234-123456789012",
  "Token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Region": "ap-northeast-2",
  "Bucket": "hongtong-private-files",
  "IdentityPoolId": "ap-northeast-2:abcd1234-5678-90ef-ghij-klmnopqrstuv"
}
```

### Token Usage Pattern
The returned token enables direct AWS SDK access:
```typescript
const credentials = new CognitoIdentityCredentials({
  IdentityPoolId: response.IdentityPoolId,
  IdentityId: response.IdentityId,
  Logins: {
    [cognitoProviderName]: response.Token
  }
});
```

## Error Responses

### Bad Request (400)
```json
{
  "statusCode": 400,
  "message": ["uuid must be a string"],
  "error": "Bad Request"
}
```

### Unauthorized (401)
```json
{
  "statusCode": 401,
  "message": "Unauthorized access - invalid JWT token",
  "error": "Unauthorized"
}
```

### Forbidden (403)
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for contractor resource access",
  "error": "Forbidden"
}
```

### Conflict (409)
```json
{
  "statusCode": 409,
  "message": "Resource conflict - contractor UUID not found",
  "error": "Conflict"
}
```

### Internal Server Error (500)
```json
{
  "statusCode": 500,
  "message": "AWS Cognito service unavailable",
  "error": "Internal Server Error"
}
```

## Usage Examples

### Basic Request
```bash
curl -X GET \
  "https://api.hongtong.com/v1/contractors/access-tokens/cognito?uuid=contractor-123-456" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

### JavaScript/TypeScript Implementation
```typescript
interface CognitoCredentials {
  IdentityId: string;
  Token: string;
  Region: string;
  Bucket: string;
  IdentityPoolId: string;
}

async function getContractorCognitoToken(
  contractorUUID: string,
  jwtToken: string
): Promise<CognitoCredentials> {
  const response = await fetch(
    `https://api.hongtong.com/v1/contractors/access-tokens/cognito?uuid=${contractorUUID}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// AWS S3 Integration Example
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { CognitoIdentityCredentials } from '@aws-sdk/credential-provider-cognito-identity';

async function accessContractorFiles(contractorUUID: string, jwtToken: string) {
  try {
    // Get Cognito credentials
    const cognitoCreds = await getContractorCognitoToken(contractorUUID, jwtToken);
    
    // Configure S3 client with Cognito credentials
    const s3Client = new S3Client({
      region: cognitoCreds.Region,
      credentials: new CognitoIdentityCredentials({
        IdentityPoolId: cognitoCreds.IdentityPoolId,
        IdentityId: cognitoCreds.IdentityId,
        Logins: {
          [cognitoProviderName]: cognitoCreds.Token
        }
      })
    });
    
    // Access private files
    const getObjectCommand = new GetObjectCommand({
      Bucket: cognitoCreds.Bucket,
      Key: `contractors/${contractorUUID}/documents/safety-certificate.pdf`
    });
    
    const result = await s3Client.send(getObjectCommand);
    return result;
    
  } catch (error) {
    console.error('Failed to access contractor files:', error);
    throw error;
  }
}
```

### Mobile Application Integration
```typescript
// React Native with AWS Amplify
import { Storage } from '@aws-amplify/storage';

async function configureAmplifyStorage(cognitoCreds: CognitoCredentials) {
  await Storage.configure({
    AWSS3: {
      bucket: cognitoCreds.Bucket,
      region: cognitoCreds.Region,
      identityPoolId: cognitoCreds.IdentityPoolId,
      customCredentialsProvider: () => ({
        identityId: cognitoCreds.IdentityId,
        credentials: {
          accessKeyId: 'COGNITO_ACCESS_KEY',
          secretAccessKey: 'COGNITO_SECRET_KEY', 
          sessionToken: cognitoCreds.Token
        }
      })
    }
  });
}
```

## Security Considerations

### Access Control
- **Contractor Isolation**: Each contractor can only access their own resources
- **Role-Based Permissions**: Different access levels based on contractor role hierarchy
- **Temporary Credentials**: Short-lived tokens minimize security exposure
- **Audit Logging**: All access requests are logged for compliance tracking

### Token Lifecycle
1. **Request Validation**: JWT token and contractor permissions verified
2. **Cognito Identity Generation**: AWS generates temporary identity credentials
3. **S3 Access**: Temporary credentials enable direct S3 access
4. **Token Expiration**: Automatic expiration after 15 minutes
5. **Re-authentication**: New token required after expiration

### Privacy Compliance
- **Data Isolation**: Contractor data is strictly segregated
- **Audit Trail**: Complete logging for GDPR and local privacy regulations
- **Secure Transport**: HTTPS encryption for all token exchanges
- **No Long-term Storage**: Tokens are not persisted server-side

## Related APIs

### File Access Endpoints
- **GET /v1/contractors/:contractorUUID/documents** - List contractor documents
- **POST /v1/contractors/:contractorUUID/documents** - Upload contractor documents
- **DELETE /v1/contractors/:contractorUUID/documents/:documentId** - Remove contractor documents

### Other Cognito Token Endpoints
- **GET /v1/partner-companies/access-tokens/cognito** - Partner company Cognito tokens
- **GET /v1/tong-places/access-tokens/cognito** - TongPlace Cognito tokens
- **GET /v1/contractors/back-office/access-tokens/cognito** - Admin-level contractor access

### Authentication Flow
- **POST /v1/users/sign-in** - Initial JWT authentication
- **POST /v1/users/refresh-token** - JWT token refresh
- **DELETE /v1/users/sign-out** - Authentication termination

## Business Rules

### Token Validity
- **Duration**: 15-minute token lifetime for security
- **Single Use Context**: Token tied to specific contractor UUID
- **Non-transferable**: Tokens cannot be shared between contractors
- **Immediate Expiration**: Invalid after JWT token expiration

### Access Patterns
- **Contractor Scoped**: Access limited to contractor-specific S3 paths
- **Document Types**: Safety certificates, permits, plans, compliance documents
- **Audit Requirements**: All file access must be logged and traceable
- **Emergency Access**: Critical safety documents have expedited access patterns

### Compliance Integration
- **Regulatory Audit**: Token usage tracked for safety compliance audits
- **Data Retention**: Access logs maintained per regulatory requirements
- **Privacy Protection**: Personal data access restricted and logged
- **Cross-border Data**: Compliance with Korean data protection laws

## Implementation Notes

### AWS Configuration
- **Region**: Asia-Pacific (Seoul) - ap-northeast-2
- **Identity Pool**: Developer-authenticated identities with contractor prefix
- **S3 Bucket Policy**: Strict IAM policies for contractor resource isolation
- **CloudWatch Logging**: Comprehensive access and error logging

### Performance Optimization
- **Connection Pooling**: AWS SDK connection reuse for efficiency
- **Credential Caching**: Client-side credential caching within token lifetime
- **Regional Optimization**: Seoul region for Korean users
- **Error Retry**: Exponential backoff for AWS service errors

### Monitoring & Alerting
- **Token Generation Rate**: Monitor for unusual access patterns
- **Error Rate Tracking**: Alert on high authentication failure rates
- **AWS Service Health**: Monitor Cognito and S3 service availability
- **Security Events**: Alert on suspicious access attempts

---

**Status**: ✅ Verified  
**Priority**: Critical - Authentication & File Access  
**Last Updated**: 2024-08-29  
**API Version**: v1

*이 문서는 HongTong API v1.0 기준으로 작성되었습니다.*