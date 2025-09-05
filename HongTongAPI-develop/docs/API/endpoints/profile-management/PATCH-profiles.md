# Profile Management - Update Profile

## 1. Endpoint Overview
**Purpose**: Updates authenticated user's profile information with support for file uploads  
**Description**: This comprehensive endpoint allows users to update their profile data including personal information, health details, emergency contacts, and file attachments (profile images, signatures, documents). Supports partial updates and complex file management operations.  
**Business Context**: Core profile management functionality enabling users to maintain current and complete profile information for compliance and operational purposes.

## 2. HTTP Method & URL
```http
PATCH /v1/profiles/
```

## 3. Authentication & Authorization
**Authentication**: JWT Bearer Token (required)  
**Authorization Guards**:
- `HealthStatusCheckGuard` - System health validation
- `JWTUserGuard` - Standard user authentication required

**Required Role**: Authenticated User  
**Token Type**: User Access Token  

## 4. Request Parameters

### Headers
```typescript
{
  "Authorization": "Bearer {user_jwt_token}",
  "Content-Type": "multipart/form-data"
}
```

### Request Body Schema (Multipart Form Data)
```typescript
{
  // Personal Information
  "name"?: string,
  "birthDay"?: string,                    // ISO date string
  "gender"?: "MALE" | "FEMALE",
  "nationality"?: string,
  "address"?: string,
  "addressDetail"?: string,
  
  // Professional Information
  "representativeIndustry"?: string,
  "career"?: number,                      // Years of experience
  "careerDisclosureStatus"?: boolean,
  
  // Emergency Contact Information
  "emergencyContactName"?: string,
  "emergencyContactGender"?: "MALE" | "FEMALE",
  "emergencyContactRelation"?: number,    // Enum value
  "emergencyContactPhone"?: string,
  "emergencyContactLocale"?: string,      // Locale code
  
  // Health Information
  "bloodType"?: number,                   // Enum value
  "dailySmoking"?: number,                // Enum value
  "weeklyDrinking"?: number,              // Enum value
  "oneTimeAlcoholDrink"?: number,         // Enum value
  "highestBloodPressure"?: number,
  "lowestBloodPressure"?: number,
  "underlyingDiseases"?: boolean,
  
  // Phone Update (optional object)
  "phone"?: {
    "phone": string,
    "locale": string
  },
  
  // File Management
  "deleteFileUUIDList"?: string,          // Comma-separated UUIDs
  
  // File Uploads
  "profileImg": File,                     // Profile image file
  "profileImg_thumbnail": File,           // Profile thumbnail file
  "signature": File,                      // Signature image file
  "signature_thumbnail": File,            // Signature thumbnail file
  "otherFiles": File[],                   // Other document files
  "otherFile_thumbnails": File[]          // Other document thumbnails
}
```

### Body Parameters Detail
| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| `name` | string | No | User's full name | - |
| `birthDay` | string | No | Date of birth | ISO date format |
| `gender` | enum | No | User gender | MALE, FEMALE |
| `nationality` | string | No | User nationality | - |
| `address` | string | No | Primary address | - |
| `addressDetail` | string | No | Address details (apartment, suite) | - |
| `representativeIndustry` | string | No | Primary industry/occupation | - |
| `career` | number | No | Years of career experience | - |
| `emergencyContactName` | string | No | Emergency contact name | Required if any emergency field provided |
| `emergencyContactGender` | enum | No | Emergency contact gender | MALE, FEMALE |
| `emergencyContactRelation` | number | No | Relationship to emergency contact | Enum value |
| `emergencyContactPhone` | string | No | Emergency contact phone | Required if any emergency field provided |
| `emergencyContactLocale` | string | No | Emergency contact phone locale | Required if any emergency field provided |
| `bloodType` | number | No | Blood type | Enum value |
| `dailySmoking` | number | No | Daily smoking habits | Enum value |
| `weeklyDrinking` | number | No | Weekly drinking frequency | Enum value |
| `oneTimeAlcoholDrink` | number | No | Single drinking session amount | Enum value |
| `careerDisclosureStatus` | boolean | No | Career info disclosure preference | - |
| `highestBloodPressure` | number | No | Systolic blood pressure | - |
| `lowestBloodPressure` | number | No | Diastolic blood pressure | - |
| `underlyingDiseases` | boolean | No | Has underlying medical conditions | - |
| `phone` | object | No | Phone number update | Complete phone object required |
| `profileImg` | File | No | Profile image file | Must include corresponding thumbnail |
| `profileImg_thumbnail` | File | No | Profile thumbnail file | Required with profileImg |
| `signature` | File | No | Signature image file | Must include corresponding thumbnail |
| `signature_thumbnail` | File | No | Signature thumbnail file | Required with signature |
| `otherFiles` | File[] | No | Additional document files | Max 10 total files, must include thumbnails |
| `otherFile_thumbnails` | File[] | No | Document thumbnail files | Match otherFiles with _thumbnail naming |
| `deleteFileUUIDList` | string | No | Files to delete | Comma-separated UUID list |

## 5. Request/Response Examples

### Success Request Example
```http
PATCH /v1/profiles/
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data

--boundary123
Content-Disposition: form-data; name="name"

홍길동
--boundary123
Content-Disposition: form-data; name="career"

12
--boundary123
Content-Disposition: form-data; name="emergencyContactName"

홍길순
--boundary123
Content-Disposition: form-data; name="emergencyContactPhone"

+82-10-9876-5432
--boundary123
Content-Disposition: form-data; name="emergencyContactLocale"

ko-KR
--boundary123
Content-Disposition: form-data; name="profileImg"; filename="profile.jpg"
Content-Type: image/jpeg

[Binary Image Data]
--boundary123
Content-Disposition: form-data; name="profileImg_thumbnail"; filename="profile_thumb.jpg"
Content-Type: image/jpeg

[Binary Thumbnail Data]
--boundary123--
```

### Success Response Example (200 OK)
```json
{
  "uuid": "user-profile-uuid-here",
  "phone": "+82-10-1234-5678",
  "locale": "ko-KR",
  "name": "홍길동",
  "birthDay": "1985-03-15T00:00:00.000Z",
  "gender": "MALE",
  "nationality": "대한민국",
  "address": "서울시 강남구 테헤란로 123",
  "addressDetail": "456호",
  "representativeIndustry": "건설업",
  "career": 12,
  "emergencyContactName": "홍길순",
  "emergencyContactGender": "FEMALE",
  "emergencyContactRelation": 1,
  "emergencyContactPhone": "+82-10-9876-5432",
  "emergencyContactLocale": "ko-KR",
  "bloodType": 1,
  "dailySmoking": 0,
  "weeklyDrinking": 2,
  "oneTimeAlcoholDrink": 1,
  "careerDisclosureStatus": true,
  "highestBloodPressure": 120,
  "lowestBloodPressure": 80,
  "underlyingDiseases": false,
  "profileImg": "https://s3.amazonaws.com/bucket/user-profile-images/new-profile.jpg",
  "profileImg_thumbnail": "https://s3.amazonaws.com/bucket/user-profile-images/new-profile_thumb.jpg",
  "signature": "https://s3.amazonaws.com/bucket/user-signatures/signature.png",
  "signature_thumbnail": "https://s3.amazonaws.com/bucket/user-signatures/signature_thumb.png",
  "fileList": [
    {
      "uuid": "file-uuid-1",
      "name": "기초안전보건교육증",
      "type": "BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE",
      "url": "https://s3.amazonaws.com/private-bucket/certificates/cert.pdf",
      "thumbnail_url": "https://s3.amazonaws.com/private-bucket/certificates/cert_thumb.jpg",
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-10T09:00:00Z"
    }
  ],
  "createdAt": "2024-12-01T08:00:00Z",
  "updatedAt": "2025-01-15T14:30:00Z"
}
```

### Error Response Examples

#### 400 Bad Request - Missing Thumbnail
```json
{
  "statusCode": 400,
  "message": "Bad Request - Profile image requires corresponding thumbnail",
  "error": "Bad Request"
}
```

#### 400 Bad Request - File Limit Exceeded
```json
{
  "statusCode": 400,
  "message": "Bad Request - other file max length is 10.",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Incomplete Emergency Contact
```json
{
  "statusCode": 400,
  "message": "Bad Request - Emergency contact information incomplete",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized - Invalid or expired user token",
  "error": "Unauthorized"
}
```

## 6. Business Logic

### Profile Update Flow
1. **User Authentication**: Extract user UUID from JWT token
2. **Emergency Contact Validation**: If any emergency field provided, validate all required fields
3. **Transaction Start**: Begin database transaction for atomicity
4. **File Processing**: 
   - Upload new profile images and thumbnails to S3
   - Upload new signature images and thumbnails to S3
   - Process other files with thumbnail matching
   - Delete specified files from both database and S3
5. **Profile Update**: Update profile data with provided fields
6. **Transaction Commit**: Complete all operations atomically
7. **Response Assembly**: Return updated profile with filtered file list

### Key Business Rules
- **Partial Updates**: Only provided fields are updated
- **File Thumbnail Requirement**: Images must include corresponding thumbnails
- **File Limit**: Maximum 10 other files per user
- **Emergency Contact Completeness**: If any emergency field provided, name, phone, and locale are required
- **File Naming Convention**: Thumbnails must follow `filename_thumbnail.ext` pattern
- **Atomic Operations**: All updates occur within database transaction
- **File Deletion**: Supports bulk file deletion via UUID list

### File Management Logic
- **Profile Images**: Uploaded to public S3 bucket
- **Signatures**: Uploaded to private S3 bucket for security
- **Other Files**: Uploaded to private S3 bucket
- **Thumbnail Matching**: System matches files with thumbnails by name prefix
- **File Type Filtering**: Response includes only relevant file types

## 7. Error Handling

### Standard HTTP Error Codes
| Code | Scenario | Resolution |
|------|----------|------------|
| 400 | Invalid data, missing thumbnails, file limit exceeded | Validate input data and file requirements |
| 401 | Missing/invalid/expired JWT token | Refresh user authentication |
| 403 | User authentication failed | Verify token validity |
| 409 | Conflict during update operation | Retry with fresh data |
| 413 | File size limit exceeded | Reduce file sizes |
| 415 | Unsupported file type | Use supported image formats |
| 422 | Validation error for enum values | Use valid enum values |
| 429 | Rate limiting exceeded | Implement request throttling |
| 500 | Internal server error | Check system health, S3 connectivity |
| 503 | Service temporarily unavailable | Wait and retry |

### Validation Rules
- Emergency contact fields validated as a group
- File thumbnails validated for presence and naming
- Blood pressure values validated for reasonable ranges
- Phone locale codes validated against supported locales

## 8. Database Operations

### Primary Operations
- **UPDATE**: User profile data in profiles table
- **INSERT**: New file records for uploaded documents
- **DELETE**: Specified files from files table
- **TRANSACTION**: All operations within single transaction

### File Operations
- **S3 Upload**: New profile images, signatures, and documents
- **S3 Delete**: Removed files from cloud storage
- **Database Sync**: File metadata synchronized with S3 operations

### Transaction Management
- Complete rollback on any operation failure
- File cleanup on transaction rollback
- Atomic updates ensure data consistency

## 9. Integration Points

### Internal Service Dependencies
- **ProfilesService**: Core profile business logic
- **FilesService**: File management operations
- **MulterService**: S3 file upload/delete operations
- **JWT Token Service**: User authentication validation

### External System Impact
- **Amazon S3**: Profile images, signatures, and documents
- **CDN Integration**: Image delivery optimization
- **File Permissions**: Updated access controls for shared files

### File Processing
- **Image Validation**: File type and size validation
- **Thumbnail Generation**: Client-provided thumbnails validated
- **Storage Organization**: Files organized by user UUID prefix

## 10. Performance Considerations

### Response Time Expectations
- Target response time: < 2000ms including file uploads
- Database transaction optimization for concurrent updates
- S3 upload operations may extend response time

### File Upload Optimization
- Concurrent S3 uploads for multiple files
- Thumbnail validation during upload process
- File size limits to prevent timeout issues

### Scalability Factors
- S3 storage scales with user base growth
- Database indexing on userUUID for profile lookups
- Connection pooling for concurrent profile updates

## 11. Security & Compliance

### Data Security
- Profile images stored in public S3 bucket
- Signatures and documents stored in private S3 bucket
- Personal health information updated securely
- Emergency contact information protected

### File Security
- Pre-signed S3 URLs for secure file access
- File type validation prevents malicious uploads
- Size limits prevent storage abuse
- Access controls on private documents

### Privacy Considerations
- Profile data contains PII and health information
- File access logging for audit purposes
- Emergency contact data requires careful handling
- Career information disclosure controlled by user preference

### Compliance Requirements
- Health information handling compliance
- File retention policies for uploaded documents
- Data protection regulations for personal information
- Audit trail for profile modifications

## Related APIs
- `GET /v1/profiles/me` - Retrieve current profile
- `DELETE /v1/profiles/remove-profile-img` - Remove profile image
- `POST /v1/profiles/basic-safety-and-health-training-certificate` - Upload safety certificate
- `PATCH /v1/profiles/file-share-other-file-into-tong-place` - Share files to TongPlace

## Notes
- This endpoint supports comprehensive profile updates with file management
- File thumbnail requirements ensure consistent UI experience
- Emergency contact validation enforces data completeness
- Transaction-based updates ensure data integrity
- File limit (10 other files) prevents storage abuse
- Consider implementing file virus scanning for uploaded documents
- Profile updates may trigger notification to related TongPlace profiles