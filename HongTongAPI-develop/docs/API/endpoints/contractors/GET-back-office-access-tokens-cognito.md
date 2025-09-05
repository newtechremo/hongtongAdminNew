# GET /contractors/back-office/access-tokens/cognito

## Overview
**Critical Authentication API** for generating AWS Cognito access tokens for back-office contractor operations. Essential for administrative document management, compliance reporting, and safety oversight functions. Enables authorized back-office personnel to access restricted administrative files.

## Technical Specification
- **Controller**: `ContractorsController`
- **Route**: `GET /v1/contractors/back-office/access-tokens/cognito`
- **Authentication**: Required (`JWTBackOfficeAdminGuard`)
- **Authorization**: Back-office administrator access control

## Request Specification
### Query Parameters
```typescript
interface BackOfficeCognitoTokenQuery {
  contractorUUID?: string;  // Contractor UUID (optional)
  adminLevel?: string;      // Admin level access (optional)
}
```

## Response Specification
### Success Response (200 OK)
```typescript
interface BackOfficeCognitoAccessTokenResponse {
  accessToken: string;      // AWS Cognito access token
  identityId: string;       // AWS Cognito identity ID
  region: string;           // AWS region
  bucket: string;           // S3 bucket name
  adminAccess: boolean;     // Administrative access flag
  expiresAt: Date;          // Token expiration time
}
```

## Safety Compliance Notes
### Life-Safety Criticality
- **Administrative Oversight**: Access to safety compliance reports and analytics
- **Regulatory Documentation**: Access to regulatory filing documents
- **Safety Audit Files**: Access to safety audit reports and compliance documentation
- **Emergency Planning**: Access to emergency response coordination documents
- **Compliance Monitoring**: Real-time access to safety compliance status files

### Usage Examples
```bash
curl -X GET \
  "https://api.hongtong.com/v1/contractors/back-office/access-tokens/cognito" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

---
**Status**: ✅ Verified  
**Priority**: Critical - Administrative Authentication  
**Last Updated**: 2024-08-24  
**API Version**: v1