# AWS Cognito Access Token Generation API - Back Office Admin Contractor File Access

## Endpoint Overview

**Endpoint**: `GET /v1/contractors/back-office/access-tokens/cognito`  
**Purpose**: Generate AWS Cognito identity tokens for back-office administrators to access contractor files for management and audit purposes  
**Business Context**: Enables administrative oversight and audit capabilities for back-office personnel to securely access contractor file resources within organizational boundaries for compliance, verification, and administrative operations.

## Business Context & Use Cases

### Administrative Operations & Compliance
- **Back-Office Management**: Administrative staff need secure access to contractor files for verification and compliance
- **Document Verification**: Business registration certificate validation and approval workflows
- **Audit Requirements**: Regulatory compliance requires administrative oversight of construction documents
- **Quality Control**: Administrative review of safety documents, work plans, and risk assessments
- **Support Operations**: Customer support and technical assistance for contractor file operations

### Organizational Hierarchy & Access Control
- **Administrative Privileges**: Back-office admins have elevated access across contractor organizations
- **Cross-Organizational Access**: Unlike regular users, admins can access multiple contractor resources
- **Audit Trail Requirements**: All administrative file access must be logged for compliance
- **Approval Workflows**: Document approval processes require administrative file access
- **Emergency Access**: Administrative access for urgent compliance or safety issues

### AWS Integration Architecture
- **Elevated Cognito Access**: Same technical implementation but with administrative authorization
- **Audit Logging**: Enhanced logging for administrative access patterns
- **S3 Private Bucket Operations**: Secure access to sensitive contractor documents
- **Organizational Prefix Access**: `contractor/{contractorUUID}/*` access with administrative scope

## Authentication & Authorization

### Back Office Admin Authentication
- **Guard**: `JWTBackOfficeAdminGuard`
- **Token Type**: Bearer JWT access token with admin privileges
- **Validation**:
  - JWT signature verification using `JWT_SECRET`
  - Token expiration validation
  - Admin user existence verification (`isAdmin: true`)
  - Subject validation: `ACCESS_TOKEN`
  - Issuer validation against `HOST` environment variable
  - **Critical Difference**: Only users with `isAdmin: true` flag can access this endpoint

### Role-Based Access Control
- **Guard**: `RoleGuard` (applied to query parameter validation)
- **Administrative Scope**: Back-office admins have cross-organizational access
- **Required Roles**: Administrative access bypasses contractor-specific role requirements
- **Resource Validation**: Admin can generate tokens for any valid contractor UUID
- **Elevated Permissions**: Administrative override capabilities for compliance operations

### Security Model Differences
| Aspect | Regular User Access | Back Office Admin Access |
|--------|-------------------|--------------------------|
| **Authorization** | JWTUserGuard | JWTBackOfficeAdminGuard |
| **Role Scope** | Contractor-specific roles | Administrative privileges |
| **Cross-Org Access** | Restricted to user's organizations | Unrestricted admin access |
| **Audit Requirements** | Standard logging | Enhanced administrative logging |
| **Use Cases** | Operational file access | Administrative oversight |

## Request Specification

### HTTP Method & URL
```
GET /v1/contractors/back-office/access-tokens/cognito?uuid={contractorUUID}
```

### Headers
```http
Authorization: Bearer {admin_jwt_access_token}
Content-Type: application/json
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `uuid` | string | Yes | Contractor UUID for which to generate administrative Cognito access token |

**Administrative Query Parameter Validation**:
- `uuid`: Must be a valid UUID string format
- Must correspond to an existing contractor in the system
- **No role restrictions**: Admin can access any contractor's files
- **Audit logging**: Parameter access is logged for compliance

### Request Example
```http
GET /v1/contractors/back-office/access-tokens/cognito?uuid=123e4567-e89b-12d3-a456-426614174000 HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...admin_token...
Content-Type: application/json
```

## Response Specification

### Success Response (200 OK)

**Content-Type**: `application/json`

**Response Schema** (Identical to regular user endpoint):
```typescript
{
  Region: string;           // AWS region for S3 operations
  Bucket: string;           // S3 private bucket name
  IdentityId: string;       // Cognito Identity ID for AWS SDK
  Token: string;            // Time-limited Cognito access token (15 minutes)
  IdentityPoolId: string;   // Cognito Identity Pool ID
}
```

**Response Example**:
```json
{
  "Region": "ap-northeast-2",
  "Bucket": "hongtong-private-files",
  "IdentityId": "ap-northeast-2:admin-12345678-1234-1234-1234-123456789012",
  "Token": "eyJraWQiOiJhcC1ub3J0aGVhc3QtMjphZG1pbi0xMjM0NTY3OC0xMjM0LTEyMzQtMTIzNC0xMjM0NTY3ODkwMTIiLCJ0eXAiOiJKV1MiLCJhbGciOiJSUzI1NiJ9...",
  "IdentityPoolId": "ap-northeast-2:87654321-4321-4321-4321-210987654321"
}
```

### Administrative Token Properties

| Property | Description | Administrative Context |
|----------|-------------|----------------------|
| `Region` | AWS region (ap-northeast-2) | Consistent with user tokens |
| `Bucket` | Private S3 bucket name | Same bucket, elevated access |
| `IdentityId` | Admin-scoped Cognito identity | Tagged for administrative audit |
| `Token` | OpenID token (15 min expiration) | Same duration, admin permissions |
| `IdentityPoolId` | Cognito pool identifier | Shared pool, different access patterns |

## AWS Cognito Integration Details

### Administrative Developer Identity Federation
```typescript
const command = new GetOpenIdTokenForDeveloperIdentityCommand({
  IdentityPoolId: process.env.COG_IDENTITY_POOL_ID,
  Logins: {
    [cognitoDevProviderName]: `${contractorUUID}/${CONTRACTOR_PREFIX}` // Same pattern as user access
  },
  TokenDuration: 15 * 60 // 15 minutes in seconds
});
```

### Administrative Access Pattern & Security Model
- **Same Organizational Prefix**: `contractor/{contractorUUID}/*`
- **Enhanced IAM Policies**: Administrative IAM roles may have broader permissions
- **Cross-Organizational Capability**: Admin can generate tokens for any contractor
- **Audit Trail Integration**: All administrative token generation is logged
- **Compliance Framework**: Meets regulatory requirements for administrative oversight

### Administrative File Operation Capabilities
With the generated token, back-office applications can perform:
- **Document Review**: Access contractor documents for approval workflows
- **Compliance Audit**: Review construction safety and regulatory documents
- **Quality Assurance**: Validate document completeness and accuracy
- **Support Operations**: Assist contractors with file-related issues
- **Emergency Access**: Urgent access for safety or compliance issues

## Error Handling

### Administrative Authentication Errors

#### 400 Bad Request - Invalid Admin Token
```json
{
  "message": "Bad Request. Invalid authorization",
  "type": "COMMON_MEMBER"
}
```

#### 401 Unauthorized - Admin Token Expired
```json
{
  "message": "Unauthorized request. Token expired",
  "type": "COMMON_MEMBER"
}
```

#### 403 Forbidden - Insufficient Admin Privileges
```json
{
  "message": "Forbidden. User does not have administrative privileges",
  "statusCode": 403
}
```

### Administrative Validation Errors

#### 400 Bad Request - Invalid Contractor UUID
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

### AWS Service Errors (Same as user endpoint)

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

## Administrative Integration Examples

### Back Office Dashboard Integration
```typescript
// Administrative Dashboard Application
interface AdminCognitoCredentials {
  Region: string;
  Bucket: string;
  IdentityId: string;
  Token: string;
  IdentityPoolId: string;
}

class AdminContractorFileService {
  private async getAdminCognitoToken(contractorUUID: string): Promise<AdminCognitoCredentials> {
    const response = await this.httpClient.get(
      `/v1/contractors/back-office/access-tokens/cognito?uuid=${contractorUUID}`,
      {
        headers: { 
          Authorization: `Bearer ${this.adminAccessToken}`,
          'X-Admin-Action': 'contractor-file-access',
          'X-Contractor-UUID': contractorUUID
        }
      }
    );
    
    // Log administrative access for audit
    await this.auditLogger.log({
      action: 'ADMIN_COGNITO_TOKEN_GENERATED',
      adminUserId: this.adminUserId,
      contractorUUID: contractorUUID,
      timestamp: new Date(),
      purpose: 'administrative-file-access'
    });
    
    return response.data;
  }
  
  async reviewContractorDocuments(contractorUUID: string): Promise<DocumentReviewData> {
    const credentials = await this.getAdminCognitoToken(contractorUUID);
    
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
    
    // List contractor documents for review
    const listCommand = new ListObjectsV2Command({
      Bucket: credentials.Bucket,
      Prefix: `contractor/${contractorUUID}/`,
      MaxKeys: 1000
    });
    
    const response = await s3Client.send(listCommand);
    return this.processDocumentsForReview(response.Contents);
  }
  
  async approveContractorDocument(contractorUUID: string, documentKey: string): Promise<void> {
    const credentials = await this.getAdminCognitoToken(contractorUUID);
    
    // Administrative document approval workflow
    await this.updateDocumentStatus(documentKey, 'APPROVED', {
      approvedBy: this.adminUserId,
      approvedAt: new Date(),
      cognitoToken: credentials.IdentityId
    });
    
    // Audit log for document approval
    await this.auditLogger.log({
      action: 'DOCUMENT_APPROVED',
      adminUserId: this.adminUserId,
      contractorUUID: contractorUUID,
      documentKey: documentKey,
      timestamp: new Date()
    });
  }
}
```

### Compliance Audit System Integration
```javascript
// Compliance Audit System
class ComplianceAuditService {
  async conductContractorAudit(contractorUUID) {
    try {
      // Generate admin token for audit purposes
      const response = await fetch(
        `/v1/contractors/back-office/access-tokens/cognito?uuid=${contractorUUID}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.adminToken}`,
            'Content-Type': 'application/json',
            'X-Audit-Purpose': 'compliance-review'
          }
        }
      );
      
      const credentials = await response.json();
      
      // Configure AWS SDK for audit operations
      const s3 = new AWS.S3({
        region: credentials.Region,
        credentials: new AWS.CognitoIdentityCredentials({
          IdentityPoolId: credentials.IdentityPoolId,
          IdentityId: credentials.IdentityId,
          Logins: {
            'cognito-identity.amazonaws.com': credentials.Token
          }
        })
      });
      
      // Audit all contractor documents
      const auditResults = await this.auditDocumentCompliance(
        s3, 
        credentials.Bucket, 
        `contractor/${contractorUUID}/`
      );
      
      return {
        contractorUUID,
        auditCompleted: new Date(),
        auditedBy: this.adminUserId,
        complianceStatus: auditResults.status,
        findings: auditResults.findings
      };
      
    } catch (error) {
      await this.auditLogger.logError({
        action: 'COMPLIANCE_AUDIT_FAILED',
        contractorUUID,
        error: error.message,
        adminUserId: this.adminUserId
      });
      throw error;
    }
  }
  
  async auditDocumentCompliance(s3, bucket, prefix) {
    const requiredDocuments = [
      'business-registration-certificate',
      'safety-compliance-certificate',
      'insurance-documentation'
    ];
    
    const listParams = {
      Bucket: bucket,
      Prefix: prefix,
      MaxKeys: 1000
    };
    
    const objects = await s3.listObjectsV2(listParams).promise();
    const findings = [];
    
    // Check for required documents
    for (const requiredDoc of requiredDocuments) {
      const found = objects.Contents.some(obj => 
        obj.Key.includes(requiredDoc)
      );
      
      if (!found) {
        findings.push({
          type: 'MISSING_REQUIRED_DOCUMENT',
          document: requiredDoc,
          severity: 'HIGH'
        });
      }
    }
    
    return {
      status: findings.length === 0 ? 'COMPLIANT' : 'NON_COMPLIANT',
      findings: findings
    };
  }
}
```

## Security Best Practices - Administrative Context

### Enhanced Administrative Security
1. **Admin Token Validation**: Strict validation of administrative privileges
2. **Audit Logging**: Comprehensive logging of all administrative file access
3. **Least Privilege**: Admin access should be limited to necessary operations only
4. **Multi-Factor Authentication**: Consider MFA requirements for administrative access
5. **Session Monitoring**: Monitor administrative session patterns for anomalies

### Administrative Access Controls
1. **Role Segregation**: Clear separation between regular users and administrators
2. **Administrative Approval**: Consider approval workflows for sensitive administrative operations
3. **Time-Based Access**: Implement time-restricted administrative access windows
4. **Geographic Restrictions**: Consider IP-based restrictions for administrative access
5. **Administrative Audit**: Regular review of administrative access patterns

### Compliance & Regulatory Requirements
1. **Document Trail**: Maintain complete audit trails for administrative file access
2. **Retention Policies**: Implement proper retention policies for administrative logs
3. **Access Justification**: Require business justification for administrative file access
4. **Compliance Reporting**: Generate regular reports on administrative access patterns
5. **External Auditing**: Support external audit requirements with proper documentation

## Administrative Workflow Integration

### Document Approval Workflow
1. **Contractor Submission**: Contractor uploads document via regular user endpoint
2. **Admin Review**: Back-office admin accesses document via administrative endpoint
3. **Compliance Check**: Administrative validation of document compliance
4. **Approval Decision**: Administrative approval or rejection with audit trail
5. **Notification**: Contractor notification of approval status

### Quality Assurance Process
1. **Random Sampling**: Administrative access for quality assurance sampling
2. **Document Validation**: Verification of document authenticity and completeness
3. **Compliance Verification**: Regulatory compliance validation
4. **Process Improvement**: Identification of process improvement opportunities
5. **Training Recommendations**: Recommendations for contractor training needs

## Related Endpoints & Administrative Operations

### Administrative API Endpoints
- `GET /v1/contractors/access-tokens/cognito` - Regular user contractor file access
- `GET /v1/admins/contractors/{contractorUUID}/business-register-number-image` - Administrative business registration management
- `PATCH /v1/tong-places/back-office/admins/operation-states` - Administrative operational state management
- `GET /v1/back-office/admins/users/search` - Administrative user search operations

### Administrative System Dependencies
- **Administrative Authentication System**: Back-office admin session management
- **Audit Logging System**: Comprehensive administrative action logging
- **Compliance Management System**: Integration with regulatory compliance workflows
- **Document Management System**: Administrative document review and approval workflows
- **Notification System**: Administrative action notifications to contractors

### Cross-Organizational Administrative Operations
- **Multi-Contractor Access**: Administrative access across multiple contractor organizations
- **Bulk Operations**: Administrative bulk operations on contractor files
- **Compliance Reporting**: Cross-organizational compliance reporting capabilities
- **Administrative Analytics**: Usage analytics and administrative insights
- **Emergency Response**: Administrative emergency access capabilities

## Performance & Monitoring - Administrative Context

### Administrative Performance Expectations
- **Token Generation**: < 500ms typical response time (same as user endpoint)
- **Administrative Load**: Lower volume but higher privilege access patterns
- **Audit Overhead**: Additional logging may impact response time slightly
- **Cross-Organizational Access**: Efficient access to multiple contractor resources

### Administrative Monitoring Metrics
- Administrative token generation patterns
- Cross-organizational access frequency
- Administrative action audit trails
- Compliance workflow completion rates
- Administrative error rates and patterns
- Document approval processing times

### Administrative Scaling Considerations
- **Back-Office User Base**: Hundreds of administrative users vs. 625,000+ regular users
- **Administrative Workflows**: Complex approval and compliance workflows
- **Audit Data Volume**: Large volume of audit and compliance data
- **Regulatory Reporting**: Regular compliance reporting requirements
- **Administrative Tool Integration**: Integration with back-office administrative tools