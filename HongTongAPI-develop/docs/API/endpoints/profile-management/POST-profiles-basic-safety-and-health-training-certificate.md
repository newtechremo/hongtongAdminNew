# POST /v1/profiles/basic-safety-and-health-training-certificate

## 📋 Overview
**Upload Safety Training Certificates**

This endpoint allows authenticated users to upload their Basic Safety and Health Training Certificate (기초안전보건교육증), a mandatory safety compliance document required for construction site access in South Korea. The system automatically shares this certificate across all construction sites (TongPlaces) where the user has permission profiles.

- **Method**: `POST`
- **Path**: `/v1/profiles/basic-safety-and-health-training-certificate`
- **Content Type**: `multipart/form-data`
- **Controller**: `ProfilesController.uploadBasicSafetyAndHealthTrainingCertificate`

## 🔒 Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token validation

### Authentication Requirements
- **Bearer Token**: Required in `Authorization` header
- **Token Type**: Access token with subject `ACCESS_TOKEN`
- **User Status**: Active user account required

## 📥 Request Specification

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Request Body (Form Data)
```typescript
{
  name: string,                    // Display name for certificate
  type: "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE", // Fixed file type
  userUUID: string,               // UUID of certificate owner
  url: File,                      // Certificate image file (required)
  thumbnail_url?: File            // Optional thumbnail image
}
```

### Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | ✅ | Display name for the safety certificate |
| `type` | `FILE_ENUM` | ✅ | Must be `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE` |
| `userUUID` | `string` | ✅ | UUID v4 of the certificate owner |
| `url` | `File` | ✅ | Certificate image file (original quality) |
| `thumbnail_url` | `File` | ❌ | Optional low-quality thumbnail image |

### File Upload Constraints
- **Supported File Types**: Images (validated by multer file filter)
- **Storage**: AWS S3 private bucket
- **Security**: Files stored with user-specific prefix for access control

## 📤 Response Specification

### Success Response (201 Created)
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "name": "기초안전보건교육증_홍길동",
  "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
  "url": "https://s3.amazonaws.com/bucket/user/uuid/certificate.jpg",
  "thumbnail_url": "https://s3.amazonaws.com/bucket/user/uuid/certificate_thumb.jpg",
  "createdAt": "2024-01-15T09:30:00.000Z",
  "updatedAt": "2024-01-15T09:30:00.000Z",
  "deletedAt": null
}
```

### Response Schema
- **Type**: `FileDefaultSuccessResponse`
- **Inherits**: `BaseParanoidResponse` (includes UUID, timestamps)
- **Contains**: File metadata with S3 URLs

## 🚨 Error Responses

### 400 Bad Request
```json
{
  "message": "Bad request. file type.",
  "statusCode": 400,
  "timestamp": "2024-01-15T09:30:00.000Z"
}
```

**Common Causes:**
- Invalid file type (must be `BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE`)
- Missing required fields
- Invalid UUID format
- File upload validation failure

### 401 Unauthorized
```json
{
  "message": "Unauthorized request.",
  "statusCode": 401,
  "type": "COMMON_MEMBER"
}
```

### 500 Internal Server Error
```json
{
  "message": "Internal server error.",
  "statusCode": 500
}
```

## 🏗️ Business Logic & Workflow

### 1. Certificate Replacement Logic
- **Automatic Cleanup**: If user already has a safety certificate, the existing one is automatically deleted before creating the new one
- **Single Certificate Policy**: Only one safety certificate per user is allowed
- **Cascade Deletion**: Associated file shares are automatically removed when replacing certificates

### 2. File Storage Process
```mermaid
graph TD
    A[Upload Request] --> B[Validate File Type]
    B --> C[Check Existing Certificate]
    C --> D[Remove Existing if Found]
    D --> E[Upload to S3 Private Bucket]
    E --> F[Create File Record]
    F --> G[Auto-Share Across Profiles]
    G --> H[Return File Metadata]
```

### 3. Multi-Profile Sharing System
The system automatically shares safety certificates across all user's permission profiles:

#### Profile Types
- **Contractor Permission Profiles**: Construction company profiles
- **Partner Company Permission Profiles**: Subcontractor company profiles  
- **TongPlace Permission Profiles**: Construction site-specific profiles

#### Sharing Logic
```typescript
// Parallel creation of file shares across all profile types
await Promise.all([
  // Contractor profile shares
  contractorPermissionProfiles.map(profile => 
    createFileShareContractorPermissionProfile(fileShareParams)
  ),
  // Partner company profile shares  
  partnerCompanyPermissionProfiles.map(profile =>
    createFileSharePartnerCompanyPermissionProfile(fileShareParams)
  ),
  // TongPlace profile shares
  tongPlacePermissionProfiles.map(profile =>
    createFileShareTongPlacePermissionProfile(fileShareParams)
  )
]);
```

## 🔄 Integration Points

### Database Transaction
- **Type**: Database transaction with error handling
- **Scope**: File creation + multi-profile sharing operations
- **Rollback**: Automatic rollback on any failure in the transaction

### AWS S3 Integration
- **Bucket**: Private S3 bucket (from `S3BUCKET_PRIVATE` config)
- **Access Control**: User-prefixed paths for security
- **File Types**: Original and thumbnail versions supported

### File Sharing Services
- `FileShareContractorPermissionProfilesService`
- `FileSharePartnerCompanyPermissionProfilesService` 
- `FileShareTongPlacePermissionProfilesService`

## 🛡️ Security Considerations

### Access Control
- **JWT Validation**: Ensures only authenticated users can upload
- **User Verification**: Database lookup confirms user exists and is active
- **File Ownership**: Certificates are linked to authenticated user only

### File Security
- **Private Storage**: All certificates stored in private S3 bucket
- **Access Patterns**: User-specific prefixes prevent cross-user access
- **Validation**: File type and content validation before storage

### Data Privacy
- **PII Protection**: Safety certificates contain personal information
- **Secure URLs**: Pre-signed URLs for file access
- **Audit Trail**: Full transaction logging for compliance

## 📊 Safety Compliance Integration

### Regulatory Context
- **Korean Law Compliance**: Basic Safety and Health Training is mandatory for construction workers
- **Site Access Control**: Certificate required for TongPlace entry
- **Audit Requirements**: Proper documentation for safety inspections

### Certificate Validation
- **File Type Enforcement**: Only safety training certificates accepted
- **Multi-Site Sharing**: Automatic distribution to all relevant construction sites
- **Version Control**: Single active certificate per user ensures current compliance

### Attendance System Integration
- **Access Verification**: Safety certificates checked during site entry
- **Compliance Reporting**: Certificate status tracked for regulatory reporting
- **Emergency Response**: Certificate information available for emergency situations

## 🔧 Implementation Notes

### File Processing
- **Upload Validation**: Multer-based file type and size validation
- **S3 Configuration**: Private bucket with user-based access controls
- **Thumbnail Generation**: Optional thumbnail creation for UI optimization

### Performance Considerations
- **Parallel Processing**: File shares created concurrently across profile types
- **Transaction Efficiency**: Single transaction scope for consistency
- **Error Handling**: Comprehensive error serialization and logging

### Monitoring & Logging
- **Upload Tracking**: Full request/response logging
- **Error Analytics**: Detailed error categorization
- **Compliance Auditing**: Certificate upload/replacement audit trail

## 📋 Usage Examples

### cURL Request
```bash
curl -X POST \
  'https://api.example.com/v1/profiles/basic-safety-and-health-training-certificate' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: multipart/form-data' \
  -F 'name=기초안전보건교육증_홍길동' \
  -F 'type=BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE' \
  -F 'userUUID=550e8400-e29b-41d4-a716-446655440000' \
  -F 'url=@certificate.jpg' \
  -F 'thumbnail_url=@certificate_thumb.jpg'
```

### JavaScript Fetch
```javascript
const formData = new FormData();
formData.append('name', '기초안전보건교육증_홍길동');
formData.append('type', 'BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE');
formData.append('userUUID', '550e8400-e29b-41d4-a716-446655440000');
formData.append('url', certificateFile);
formData.append('thumbnail_url', thumbnailFile);

const response = await fetch('/v1/profiles/basic-safety-and-health-training-certificate', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + accessToken
  },
  body: formData
});

const result = await response.json();
```

---

**Related Endpoints:**
- `DELETE /v1/profiles/remove-basic-safety-and-health-training-certificate/:userUUID` - Remove safety certificate
- `GET /v1/profiles/me` - Get profile with certificate information
- `PATCH /v1/profiles/file-share-other-file-into-tong-place` - Share other files across sites