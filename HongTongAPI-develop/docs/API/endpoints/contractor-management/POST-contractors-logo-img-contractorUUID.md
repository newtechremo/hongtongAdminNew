# POST /v1/contractors/logo-img/:contractorUUID

**Verification Status**: ⚠️ Needs Review

## Overview

This API endpoint allows authorized users to upload logo images for contractors. Users with OWNER, CO_OWNER, or MANAGER roles can upload and update contractor logo images stored in AWS S3. The endpoint handles multipart form data and stores the uploaded image in a public S3 bucket with CloudFront CDN integration.

## Technical Specification

- **Controller**: `ContractorsController`
- **Service Method**: `contractorsService.updateLogoImage()`
- **Route**: `POST /v1/contractors/logo-img/:contractorUUID`
- **API Version**: v1
- **Module**: `ContractorsModule`
- **Content Type**: `multipart/form-data`

## Request

### Headers
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: multipart/form-data
```

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `contractorUUID` | string | Yes | UUID of the contractor to update logo | Valid UUID v4 format |

### Request Body (Multipart Form Data)

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `logoImg` | file | Yes | Logo image file | Image file (PNG, JPG, etc.) |

### Path Parameter DTO
```typescript
export class ModifyLogoImageToContractorParamDto {
  contractorUUID: string;  // UUID v4, required
}
```

### Request Body DTO
```typescript
export class UploadLogoImageToContractorBodyDto {
  logoImg: string;  // File upload field
}
```

### File Upload Specifications
- **Maximum File Count**: 1 file
- **File Field Name**: `logoImg`
- **Storage Location**: AWS S3 Public Bucket
- **CDN**: CloudFront distribution
- **File Prefix**: `CONTRACTOR_PREFIX`

### Request Validation
- Path parameter `contractorUUID` must be valid UUID v4
- File must be provided in `logoImg` field
- User must have valid JWT token
- User must have OWNER, CO_OWNER, or MANAGER role for the contractor

## Response

### Success Response (200 OK)
```json
{
  "id": 123,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T10:45:00.000Z",
  "deletedAt": null,
  "version": 2,
  "name": "ABC Construction Co.",
  "allowState": "ALLOWED",
  "initializationState": 7,
  "address": "123 Construction Street",
  "addressDetail": "Building A, Floor 3",
  "longitude": 126.9784,
  "latitude": 37.5665,
  "email": "contact@abc-construction.com",
  "tel": "0212345678",
  "phone": "01012345678",
  "locale": "ko-KR",
  "businessRegisterNumber": "123-45-67890",
  "dunsNumber": "12-345-6789",
  "timeZoneLocale": "Asia/Seoul",
  "logoImg": "https://d123456789.cloudfront.net/contractor/550e8400-e29b-41d4-a716-446655440000/logo-12345.png",
  "businessRegisterNumberImg": "https://s3.amazonaws.com/bucket/business-reg.png",
  "ownerUUID": "550e8400-e29b-41d4-a716-446655440001"
}
```

### Response Schema
The response follows the same structure as `ContractorDefaultSuccessResponse` with the updated `logoImg` URL pointing to the newly uploaded image.

### Error Responses

#### 400 Bad Request - Missing Files
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message invalid upload files",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Missing Logo Image
```json
{
  "statusCode": 400,
  "message": "Bad Request Response Message invalid upload logoImg files",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "UnAuthorized Response Message",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden Request Response Message",
  "error": "Forbidden"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict Response Message",
  "error": "Conflict"
}
```

#### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Response Message",
  "error": "Too Many Requests"
}
```

#### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Request Response Message",
  "error": "Internal Server Error"
}
```

## Business Logic

### File Upload Process
1. **Request Validation**: Validate path parameters and multipart form data
2. **File Validation**: Ensure `logoImg` file is present in the request
3. **S3 Upload Preparation**: Create upload parameters with contractor UUID prefix
4. **File Upload**: Upload to public S3 bucket using `MulterService`
5. **Database Update**: Update contractor record with new logo image URL
6. **Transaction Management**: Wrap database operations in transaction

### Permission Validation Flow
1. **Authentication**: Verify JWT token via `JWTUserGuard`
2. **Health Check**: Validate system health via `HealthStatusCheckGuard`
3. **Authorization**: Check user has OWNER, CO_OWNER, or MANAGER role for contractor
4. **Resource Access**: Validate user can modify specified contractor

### File Storage Strategy
- **Public Bucket**: Images stored in public S3 bucket for web access
- **CDN Integration**: CloudFront distribution for optimized delivery
- **File Organization**: Files organized by contractor UUID prefix
- **File Naming**: Unique file names generated for collision avoidance

## Database Operations

### MySQL Operations
- **Transaction Wrapped**: All operations within database transaction
- **Update Operation**: Update contractor entity with new `logoImg` URL
- **Version Control**: Entity version incremented on update
- **Error Handling**: Transaction rollback on any failures

### File Storage Operations
- **S3 Upload**: Store file in public bucket with proper permissions
- **URL Generation**: Generate public URL for database storage
- **File Organization**: Use contractor UUID for logical file grouping

## Dependencies

### Internal Services
- `ContractorsService`: Business logic for contractor operations
- `MulterService`: File upload and S3 operations
- `ConfigService`: AWS configuration management
- Database transaction utilities

### External Services
- **AWS S3**: File storage service (public bucket)
- **CloudFront**: CDN for image delivery
- **MySQL**: Database for contractor metadata

### Guards and Interceptors
- `HealthStatusCheckGuard`: System health validation
- `JWTUserGuard`: JWT authentication
- `RoleGuard`: Role-based authorization
- `FileFieldsInterceptor`: Multipart file handling

### AWS Integration
- **S3 Public Bucket**: Configured via environment variables
- **File Prefix**: `CONTRACTOR_PREFIX` for organizational structure
- **Upload Parameters**: Bucket, file, prefix, and resource UUID

## Security Considerations

### Authentication Requirements
- Valid JWT Bearer token required
- User must be authenticated and active
- Token must contain valid contractor permissions

### Authorization Model
- Role-based access control (RBAC)
- Required roles: OWNER, CO_OWNER, or MANAGER
- Permissions validated against specific contractor resource
- Hierarchy strength: 0 (no role hierarchy)

### File Security
- Public S3 bucket allows public read access
- Files accessible via CloudFront CDN
- No sensitive data should be in logo images
- File type validation may be implemented at service level

### Data Protection
- Logo images are public by design
- Consider file size limits to prevent abuse
- File name collision prevention through UUID prefixing

## Performance Considerations

### File Upload Performance
- Direct S3 upload for optimal performance
- CloudFront CDN for global content delivery
- Consider file size limits (not specified in current implementation)

### Database Performance
- Transaction-wrapped operations ensure consistency
- Version control prevents concurrent update conflicts
- Consider connection pooling for high load scenarios

### Storage Optimization
- Public bucket reduces access latency
- CDN caching improves global performance
- File organization by contractor UUID aids management

### Error Handling
- Comprehensive error handling with transaction rollback
- Detailed error messages for debugging
- Graceful handling of file upload failures

## Usage Examples

### cURL Example

```bash
curl -X POST \
  'https://api.example.com/v1/contractors/logo-img/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -F 'logoImg=@/path/to/logo.png'
```

### JavaScript FormData Example

```javascript
async function uploadContractorLogo(contractorUUID, logoFile, token) {
  const formData = new FormData();
  formData.append('logoImg', logoFile);

  const response = await fetch(
    `https://api.example.com/v1/contractors/logo-img/${contractorUUID}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

// Usage example
const fileInput = document.getElementById('logoInput');
const file = fileInput.files[0];
const contractorUUID = '550e8400-e29b-41d4-a716-446655440000';

try {
  const updatedContractor = await uploadContractorLogo(
    contractorUUID,
    file,
    'your-jwt-token'
  );
  console.log('Logo uploaded successfully:', updatedContractor.logoImg);
} catch (error) {
  console.error('Upload failed:', error);
}
```

### React Hook Example

```typescript
import { useState } from 'react';

interface UseLogoUploadResult {
  uploading: boolean;
  uploadLogo: (contractorUUID: string, file: File) => Promise<void>;
  error: string | null;
}

function useLogoUpload(token: string): UseLogoUploadResult {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadLogo = async (contractorUUID: string, file: File) => {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('logoImg', file);

      const response = await fetch(
        `/v1/contractors/logo-img/${contractorUUID}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const result = await response.json();
      console.log('Logo updated:', result.logoImg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return { uploading, uploadLogo, error };
}
```

## Related Documentation

- [GET /v1/contractors/infos](./GET-contractors-infos.md) - Basic contractor information retrieval
- [DELETE /v1/contractors/logo-img/:contractorUUID](./DELETE-contractors-logo-img-contractorUUID.md) - Logo image removal
- [PATCH /v1/contractors/update-infos](./PATCH-contractors-update-infos.md) - Contractor profile updates
- [AWS S3 Integration Documentation](../core-infrastructure/) - File storage details
- [Multipart File Upload Documentation](../file-sharing/) - File upload patterns
- [Role-Based Access Control Documentation](../permission-management/) - RBAC system details