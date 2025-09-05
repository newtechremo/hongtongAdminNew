# GET /documents/all-private-files/access-tokens/cognito

## Overview
**Critical Authentication API** for accessing private safety documents and compliance files. Essential for authorized personnel to access restricted safety documentation, regulatory compliance files, and confidential safety reports. Ensures secure access to sensitive safety-critical information.

## Technical Specification
- **Controller**: `DocumentsController`
- **Route**: `GET /v1/documents/all-private-files/access-tokens/cognito`
- **Authentication**: Required (`JWTUserGuard`)
- **Authorization**: Role-based access to private documents

## Request Specification
### Query Parameters
```typescript
interface PrivateFilesTokenQuery {
  documentType?: string;    // Type of documents to access
  accessLevel?: string;     // Required access level
  purpose?: string;         // Access purpose
}
```

## Response Specification
### Success Response (200 OK)
```typescript
interface PrivateFilesCognitoTokenResponse {
  accessToken: string;      // AWS Cognito access token
  identityId: string;       // AWS Cognito identity ID
  region: string;           // AWS region
  privateBucket: string;    // Private S3 bucket name
  permissions: string[];    // Granted permissions
  expiresAt: Date;          // Token expiration time
}
```

## Safety Compliance Notes
### Life-Safety Criticality
- **Confidential Safety Reports**: Access to sensitive safety investigation reports
- **Regulatory Compliance Files**: Access to confidential regulatory submissions
- **Emergency Response Plans**: Access to detailed emergency response procedures
- **Safety Audit Reports**: Access to internal safety audit documentation
- **Incident Investigation Files**: Access to confidential accident investigation reports

### Security Features
- Role-based access control for sensitive safety documents
- Audit trail of all private document access
- Time-limited access tokens for enhanced security
- Encrypted document storage and transmission

### Usage Examples
```bash
curl -X GET \
  "https://api.hongtong.com/v1/documents/all-private-files/access-tokens/cognito" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---
**Status**: ✅ Verified  
**Priority**: Critical - Private Document Access  
**Last Updated**: 2024-08-24  
**API Version**: v1