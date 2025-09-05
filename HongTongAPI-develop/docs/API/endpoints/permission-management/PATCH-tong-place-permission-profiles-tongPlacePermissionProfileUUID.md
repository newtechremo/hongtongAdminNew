# PATCH /v1/tong-place-permission-profiles/:tongPlacePermissionProfileUUID

## Overview
Updates TongPlace permission profiles with comprehensive profile data synchronization capabilities across organizational boundaries. This endpoint enables both individual profile updates and cross-organizational data consistency maintenance between TongPlace, contractor, and partner company profiles.

**Priority**: MEDIUM  
**HTTP Method**: PATCH  
**Route**: `/v1/tong-place-permission-profiles/:tongPlacePermissionProfileUUID`  
**Content-Type**: `multipart/form-data`

## Purpose
This endpoint serves dual purposes:
1. **Direct Profile Updates**: Update individual TongPlace permission profile attributes
2. **Cross-Organizational Synchronization**: Maintain consistency between organizational profiles during updates

## Authentication & Authorization

### Required Guards
- `HealthStatusCheckGuard` - System health verification
- `JWTUserGuard` - JWT token authentication
- `EmergencySirenGuard` - Emergency state validation

### Authentication Requirements
- **Bearer Token**: Required in Authorization header
- **User Type**: Authenticated users with valid TongPlace access
- **Emergency State**: Profile updates blocked during active emergency situations

### Permission Context
- Users can only update their own permission profiles
- Updates automatically propagate to associated organizational profiles
- Emergency contact changes require complete emergency information set

## Request Specification

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tongPlacePermissionProfileUUID` | string (UUID) | Yes | Unique identifier for the TongPlace permission profile to update |

### Headers

```http
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Request Body (Multipart Form Data)

#### Profile Information
```typescript
interface UpdatePermissionProfileBodyDto {
  // Basic Profile Data
  state?: PERMISSION_STATE;
  affiliation?: string;
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  nationality?: string;
  address?: string;
  addressDetail?: string;
  
  // Contact Information
  phone?: {
    locale: MobilePhoneLocale;
    phone: string;
  };
  
  // Professional Information
  representativeIndustry?: string;
  career?: number;
  careerDisclosureStatus?: boolean;
  jobTitleUUID?: string;
  teamUUID?: string;
  
  // Emergency Contact (All fields required if any provided)
  emergencyContactName?: string;
  emergencyContactGender?: GENDER_ENUM;
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  emergencyContactPhone?: string;
  emergencyContactLocale?: MobilePhoneLocale;
  
  // Health Information
  bloodType?: BLOOD_TYPE_ENUM;
  dailySmoking?: DAILY_SMOKING_ENUM;
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  
  // File Management
  deleteFileUUIDList?: string[]; // Comma-separated UUID list
}
```

#### File Uploads
```typescript
interface FileUploads {
  // Profile Images (both required if updating profile image)
  profileImg?: File;           // Original profile image
  profileImg_thumbnail?: File; // Thumbnail version
  
  // Signature Images (both required if updating signature)
  signature?: File;            // Original signature image  
  signature_thumbnail?: File;  // Thumbnail version
  
  // Other Documents
  otherFiles?: File[];         // Multiple document files
  otherFile_thumbnails?: File[]; // Corresponding thumbnail files
}
```

#### File Upload Requirements

1. **Profile & Signature Images**:
   - Both original and thumbnail versions must be provided together
   - Throws `BadRequestException` if only one version provided

2. **Other Documents**:
   - Maximum 10 files per profile (including existing files)
   - Thumbnail files must follow naming convention: `{original}_thumbnail.{ext}`
   - File extensions can differ between original and thumbnail

3. **File Storage**:
   - Profile images: Public S3 bucket
   - Signatures: Private S3 bucket
   - Other documents: Private S3 bucket

## Response Specification

### Success Response (200 OK)
```typescript
interface TongPlacePermissionProfileWithAttendanceInfo {
  tongPlacePermissionProfile: {
    uuid: string;
    state: PERMISSION_STATE;
    affiliation: string;
    phone: string;
    locale: MobilePhoneLocale;
    name: string;
    birthDay: Date;
    gender: GENDER_ENUM;
    nationality: string;
    address: string;
    addressDetail: string;
    representativeIndustry: string;
    career: number;
    emergencyContactName: string;
    emergencyContactGender: GENDER_ENUM;
    emergencyContactRelation: EMERGENCY_CONTACT_RELATION_ENUM;
    emergencyContactPhone: string;
    emergencyContactLocale: MobilePhoneLocale;
    bloodType: BLOOD_TYPE_ENUM;
    dailySmoking: DAILY_SMOKING_ENUM;
    weeklyDrinking: WEEKLY_DRINKING_ENUM;
    oneTimeAlcoholDrink: ONE_TIME_ALCOHOL_DRINK_ENUM;
    careerDisclosureStatus: boolean;
    highestBloodPressure: number;
    lowestBloodPressure: number;
    underlyingDiseases: boolean;
    profileImg: string;         // S3 URL
    profileImg_thumbnail: string; // S3 URL
    signature: string;          // S3 URL
    signature_thumbnail: string; // S3 URL
    contractorUUID: string;
    partnerCompanyUUID: string;
    userUUID: string;
    tongPlaceUUID: string;
    createdAt: Date;
    updatedAt: Date;
    
    // Related entities
    tongPlace: TongPlace;
    user: User;
    team: Team;
    jobTitle: JobTitle;
    fileShareTongPlacePermissionProfileList: FileShare[];
  };
  tongPlaceAttendanceInfo: {
    userUUID: string;
    tongPlaceUUID: string;
    firstAttendanceDate: Date;
    lastAttendanceDate: Date;
    totalAttendanceDays: number;
    // Additional attendance metadata
  };
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Bad request. phone(+1234567890) must be a valid mobile phone number from ko-KR",
  "error": "Bad Request"
}
```

**Common 400 Error Cases**:
- Invalid phone number format for specified locale
- Incomplete emergency contact information
- Missing required thumbnail files
- Exceeding maximum file limits (10 files)

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized access",
  "error": "Unauthorized"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Not found. tong place permission profile.",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Resource conflict occurred",
  "error": "Conflict"
}
```

## Business Logic & Synchronization

### Profile Update Process

1. **Validation Phase**:
   - Validate `tongPlacePermissionProfileUUID` exists
   - Verify user ownership of the profile
   - Validate emergency contact completeness
   - Validate phone number format against locale

2. **File Processing Phase**:
   - Upload new profile/signature images to appropriate S3 buckets
   - Process other document files with thumbnail validation
   - Remove deleted files from S3 and database
   - Update file sharing relationships

3. **Profile Synchronization Phase**:
   - Update TongPlace permission profile with new data
   - Propagate changes to contractor/partner company profiles (if applicable)
   - Maintain referential integrity across organizational boundaries

### Cross-Organizational Synchronization

The endpoint automatically synchronizes profile data across organizational levels:

```typescript
// Update propagation flow
TongPlacePermissionProfile
  ↓ (synchronizes with)
ContractorPermissionProfile (if user belongs to contractor)
  ↓ (and/or)
PartnerCompanyPermissionProfile (if user belongs to partner company)
```

### File Management Logic

1. **Other Files Limit Check**:
   ```typescript
   const totalFiles = existingFiles.length + newFiles.length - deletedFiles.length;
   if (totalFiles > 10) throw BadRequestException;
   ```

2. **File Sharing Creation**:
   - Creates `FileShareTongPlacePermissionProfile` entries
   - Links files to specific permission profiles
   - Maintains file access control based on organizational hierarchy

## Validation Rules

### Emergency Contact Validation
All emergency contact fields are required if any is provided:
- `emergencyContactName`
- `emergencyContactGender`
- `emergencyContactRelation`
- `emergencyContactPhone`
- `emergencyContactLocale`

### Phone Number Validation
- Must be valid mobile phone format for specified locale
- Supports international locales (ko-KR, en-US, etc.)
- Updates both profile and permission profile phone numbers
- Account phone number remains unchanged

### File Upload Validation
- Profile images require both original and thumbnail
- Signature images require both original and thumbnail
- Other files support optional thumbnails with naming convention
- Maximum 10 total other files per profile

## Integration Points

### Related Systems
- **File Management**: S3 storage, file sharing permissions
- **User Profiles**: Basic profile synchronization
- **Attendance System**: Profile data used for attendance records
- **Permission System**: Role and team updates
- **Audit System**: Profile change tracking

### Organizational Hierarchy Impact
- **TongPlace Level**: Direct profile updates
- **Contractor Level**: Inherited profile data synchronization
- **Partner Company Level**: Cross-organizational consistency

## Usage Examples

### Update Basic Profile Information
```bash
curl -X PATCH \
  'https://api.example.com/v1/tong-place-permission-profiles/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer <jwt_token>' \
  -F 'name=김철수' \
  -F 'phone[phone]=010-1234-5678' \
  -F 'phone[locale]=ko-KR' \
  -F 'address=서울시 강남구' \
  -F 'addressDetail=123-45번지'
```

### Update Profile with Images
```bash
curl -X PATCH \
  'https://api.example.com/v1/tong-place-permission-profiles/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer <jwt_token>' \
  -F 'profileImg=@profile.jpg' \
  -F 'profileImg_thumbnail=@profile_thumbnail.jpg' \
  -F 'signature=@signature.png' \
  -F 'signature_thumbnail=@signature_thumbnail.png'
```

### Update with Emergency Contact
```bash
curl -X PATCH \
  'https://api.example.com/v1/tong-place-permission-profiles/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer <jwt_token>' \
  -F 'emergencyContactName=김영희' \
  -F 'emergencyContactGender=FEMALE' \
  -F 'emergencyContactRelation=1' \
  -F 'emergencyContactPhone=010-9876-5432' \
  -F 'emergencyContactLocale=ko-KR'
```

### Add Other Documents
```bash
curl -X PATCH \
  'https://api.example.com/v1/tong-place-permission-profiles/550e8400-e29b-41d4-a716-446655440000' \
  -H 'Authorization: Bearer <jwt_token>' \
  -F 'otherFiles=@certificate.pdf' \
  -F 'otherFile_thumbnails=@certificate_thumbnail.jpg' \
  -F 'otherFiles=@license.pdf' \
  -F 'otherFile_thumbnails=@license_thumbnail.jpg'
```

## Related Synchronization Endpoint

### POST Profile Synchronization
For dedicated cross-organizational profile synchronization, use:

**Endpoint**: `POST /v1/tong-place-permission-profiles/organizations/permission-profiles/tong-places/:tongPlaceUUID/synchronization`

**Purpose**: Synchronizes requester's organizational profiles with user's base profile based on current attendance status.

**Key Differences**:
- Uses `tongPlaceUUID` instead of `tongPlacePermissionProfileUUID`
- Determines synchronization scope based on current attendance
- Focuses solely on profile data synchronization
- No file upload capabilities

## Technical Implementation Notes

### Transaction Management
- All operations wrapped in database transactions
- File uploads and database updates are atomic
- Rollback on any failure ensures consistency

### Performance Considerations
- File uploads processed in parallel where possible
- Thumbnail generation handled asynchronously
- Database queries optimized for profile relationships

### Security Measures
- File type validation and size limits
- S3 bucket access control based on file sensitivity
- User authorization verified before any modifications
- Emergency contact data encrypted at rest

## Error Recovery

### File Upload Failures
- Partial uploads are cleaned up automatically
- Database rollback removes incomplete file references
- S3 objects are removed if database commit fails

### Validation Failures
- Clear error messages indicate specific validation issues
- No partial updates applied on validation errors
- Original data preserved on any failure

## Monitoring & Observability

### Key Metrics
- Profile update success/failure rates
- File upload performance and error rates
- Synchronization propagation latency
- Emergency contact update frequency

### Logging
- All profile updates logged with user context
- File operations logged with S3 metrics
- Synchronization events tracked for audit purposes
- Error conditions logged with detailed context

This endpoint provides comprehensive profile management with built-in synchronization capabilities, ensuring consistent user data across all organizational levels within the construction management system.