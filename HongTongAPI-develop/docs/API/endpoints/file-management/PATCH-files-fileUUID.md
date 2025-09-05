# PATCH /v1/files/:fileUUID - File Metadata Management

## Overview

Updates file metadata within the HyeonJangTong construction safety management system. This endpoint enables secure modification of file properties including name changes and associated profile information, while maintaining strict access control and multi-tenant file sharing permissions across contractors, partner companies, and construction sites.

**Key Features:**
- Secure file metadata modification with permission validation
- Multi-tenant file access control system
- Construction site document management integration
- Safety compliance document handling
- Automated file sharing permission propagation
- Profile-based response customization
- S3 storage system integration
- Database transaction integrity

**Business Context:**
- Critical for construction site document lifecycle management
- Enables safety compliance document organization
- Supports multi-organizational file sharing workflows
- Maintains audit trails for regulatory compliance
- Integrates with attendance and permission management systems

## Technical Specification

**Endpoint:** `PATCH /v1/files/:fileUUID`  
**Method:** `PATCH`  
**Authentication:** Bearer Token (JWTUserGuard)  
**Authorization:** User must have file access permissions  
**Health Check:** HealthStatusCheckGuard applied  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Path Parameters

| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| `fileUUID` | string | Yes | Unique identifier of the file to update | UUID v4 format |

### Request Body Schema

```json
{
  "name": "string (optional)",
  "profileUUID": "string (optional)",
  "tongPlacePermissionProfileUUID": "string (optional)"
}
```

#### Request Body Parameters

| Field | Type | Required | Description | Validation | Constraints |
|-------|------|----------|-------------|------------|-------------|
| `name` | string | No | File display name for UI presentation | String validation | Used for safety documents like "기초안전보건교육증" |
| `profileUUID` | string | No | Basic profile UUID for response customization | UUID v4 format | Returns profile with fileList when provided |
| `tongPlacePermissionProfileUUID` | string | No | Construction site profile UUID for response | UUID v4 format | Returns profile with file sharing permissions |

### File Type Categories

The system supports the following file types for construction safety management:

| Type | Description | Usage Context |
|------|-------------|---------------|
| `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE` | 기초안전보건교육증 | Safety compliance requirement (1 file limit) |
| `CONSENT_TO_PERSONAL_INFORMATION` | 개인정보 수집 이용 및 제공 동의서 | Site registration documents |
| `TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION` | 교육 이수 및 보호구 수령 확인서 | Site registration documents |
| `SAFETY_MANAGEMENT_PLEDGE` | 안전관리 서약서 | Site registration documents |
| `HEALTH_QUESTIONNAIRE` | 건강문진표 | Site registration documents |
| `OTHER_FILE` | 기본 프로필 기타 서류 | General documents (10 file limit) |
| `CONTRACTOR_OTHER_FILE` | 시공사 프로필 기타 서류 | Contractor-specific documents (10 file limit) |
| `PARTNER_COMPANY_OTHER_FILE` | 협력사 프로필 기타 서류 | Partner company documents (10 file limit) |
| `TONG_PLACE_OTHER_FILE` | 현장 프로필 기타 서류 | Site-specific documents (10 file limit) |

## Response Schema

### Success Response (200 OK)

The response format depends on the request parameters:

#### Default Response (No Profile UUIDs)
```json
{
  "uuid": "file-uuid-123",
  "name": "Updated Safety Certificate.pdf",
  "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
  "url": "https://s3-bucket.amazonaws.com/path/to/file.pdf",
  "thumbnail_url": "https://s3-bucket.amazonaws.com/path/to/thumbnail.jpg",
  "createdAt": "2024-08-24T10:30:00.000Z",
  "updatedAt": "2024-08-24T10:35:00.000Z",
  "deletedAt": null
}
```

#### Profile Response (profileUUID provided)
```json
{
  "uuid": "profile-uuid-456",
  "fileList": [
    {
      "uuid": "file-uuid-123",
      "name": "Updated Safety Certificate.pdf",
      "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
      "url": "https://s3-bucket.amazonaws.com/path/to/file.pdf",
      "thumbnail_url": "https://s3-bucket.amazonaws.com/path/to/thumbnail.jpg"
    }
  ],
  "user": {
    "uuid": "user-uuid-789",
    "name": "John Doe"
  }
}
```

#### TongPlace Permission Profile Response (tongPlacePermissionProfileUUID provided)
```json
{
  "tongPlacePermissionProfile": {
    "uuid": "tong-place-permission-profile-uuid-101",
    "userUUID": "user-uuid-789",
    "tongPlaceUUID": "tong-place-uuid-202",
    "fileShareTongPlacePermissionProfileList": [
      {
        "uuid": "file-share-uuid-303",
        "file": {
          "uuid": "file-uuid-123",
          "name": "Updated Safety Certificate.pdf",
          "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
          "url": "https://s3-bucket.amazonaws.com/path/to/file.pdf"
        }
      }
    ]
  },
  "tongPlaceAttendanceInfo": {
    "uuid": "attendance-info-uuid-404",
    "userUUID": "user-uuid-789",
    "tongPlaceUUID": "tong-place-uuid-202",
    "isActive": true
  }
}
```

## Business Logic Flow

### 1. File Access Validation
```
1. Extract fileUUID from path parameter
2. Validate JWT token and user authentication
3. Perform health status check
4. Locate file record in database
5. Verify user has permission to modify the file
```

### 2. Metadata Update Process
```
1. Begin database transaction
2. Retrieve current file record
3. Apply metadata updates (name only currently)
4. Update file record in database
5. Propagate updates to file sharing permissions
```

### 3. File Sharing Permission Updates
The system automatically updates all related file sharing permissions:

#### Contractor Permission Profiles
- Updates all `FileShareContractorPermissionProfile` records
- Maintains contractor-level file access control
- Preserves contractor-specific document organization

#### Partner Company Permission Profiles  
- Updates all `FileSharePartnerCompanyPermissionProfile` records
- Ensures partner company document consistency
- Maintains subcontractor file access rights

#### TongPlace Permission Profiles
- Updates all `FileShareTongPlacePermissionProfile` records
- Synchronizes construction site document access
- Maintains site-specific file organization

### 4. Response Customization
Based on request parameters, returns:
- **Default**: Updated file metadata only
- **Profile Response**: Complete profile with file list
- **TongPlace Response**: Construction site profile with attendance info

## Security Implementation

### Authentication & Authorization
- **JWT Validation**: Verifies bearer token authenticity
- **User Permission Check**: Ensures file access rights
- **Health Status Verification**: Confirms system operational status
- **Rate Limiting**: Prevents abuse and ensures system stability

### File Access Control Matrix

| User Role | File Types Accessible | Modification Rights |
|-----------|----------------------|-------------------|
| OWNER | All organizational files | Full modification |
| CO_OWNER | All organizational files | Full modification |
| MANAGER | Site-specific files | Limited modification |
| VIEWER | Site-specific files | Read-only |

### Multi-Tenant Security
- **Profile Isolation**: Users can only access their associated files
- **Organization Boundaries**: Strict separation between contractors/partners
- **Site-Based Access**: Construction site permissions enforced
- **Audit Trail**: All modifications logged for compliance

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad Request",
  "error": "Invalid request parameters"
}
```

### 401 Unauthorized  
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "JWT token is missing or invalid"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403, 
  "message": "Forbidden",
  "error": "Access to this resource is forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not found file.",
  "error": "Not Found"
}
```

### 408 Request Timeout
```json
{
  "statusCode": 408,
  "message": "Request Timeout",
  "error": "Request timeout"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Conflict", 
  "error": "Resource conflict"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too Many Requests",
  "error": "Rate limit exceeded"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "An unexpected error occurred"
}
```

### 503 Service Unavailable
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "일시적 장애"
}
```

## Example Requests

### Update File Name Only
```bash
curl -X PATCH \
  https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Certificate"
  }'
```

### Update File and Get Profile Response
```bash
curl -X PATCH \
  https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Certificate",
    "profileUUID": "456e7890-e89b-12d3-a456-426614174001"
  }'
```

### Update File and Get TongPlace Permission Profile
```bash
curl -X PATCH \
  https://api.example.com/v1/files/123e4567-e89b-12d3-a456-426614174000 \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Safety Certificate",
    "tongPlacePermissionProfileUUID": "789e0123-e89b-12d3-a456-426614174002"
  }'
```

## Technical Implementation

### Database Transaction
- Uses `executeQueryWithTransaction` for data consistency
- Updates file metadata and all related file share permissions atomically
- Supports both QueryRunner and direct repository operations

### Security Features
- JWT authentication with user validation
- Health status checking before processing
- File ownership validation through user relationships
- Permission-based access control

### Performance Considerations
- Batch updates for multiple file share permissions
- Optimized queries with specific select fields
- Efficient transaction management for data integrity

## Business Rules

1. **File Ownership**: Users can only update files they own
2. **Permission Sync**: File updates automatically sync across all permission profiles
3. **Metadata Only**: This endpoint only updates file metadata, not the actual file content
4. **Optional Responses**: Response format varies based on client needs (profile or permission data)

## Integration Notes

### Related Endpoints
- File creation is handled through domain-specific endpoints (profiles, contractors, etc.)
- File deletion through `removePrivateFile` and `removePublicFile` service methods
- File sharing managed through separate permission profile APIs

### AWS S3 Integration
- File URLs point to S3 bucket storage
- Supports both public and private bucket access
- CloudFront CDN for optimized file delivery
- Cognito identity for private file access control

## File Upload Architecture

**Note**: Direct file upload via `/v1/files/upload` endpoint does not exist. File uploads are handled through domain-specific controllers:

- **Profile Files**: `PATCH /v1/profiles/update` with multipart form data
- **Contractor Files**: `POST /v1/contractors/upload-files/{contractorUUID}`
- **Partner Company Files**: Domain-specific upload endpoints
- **Document Files**: Document management endpoints with file upload
- **TongPlace Files**: TongPlace permission profile endpoints

Each upload endpoint uses the `MulterService` for S3 integration with appropriate bucket selection (public/private) and permission controls.